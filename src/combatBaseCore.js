import { lanternEscortWinner } from './lanternEscort.js';
import {resolveElementalPacket} from './elementalPacket.js';
import {prepareWaterAction,reconcileWaterPrisons,resolveWaterDisplacement,resolveWaterSupport,waterActionPreview,
  waterHitRead,waterPrisonActionBlocked,waterPrisonCommands,waterTargetValid} from './waterCombat.js';
import {anchoredGroundRecipients,anchorGroundBand,applyAnchoredGround,applyEarthRestraint,earthControlTarget,earthRestraintPlan,earthTechniqueReason,stoneArmorAgility,stoneArmorProfile} from './canonicalEarth.js';
import {
  canonicalTaijutsuAccuracyLoss, canonicalTaijutsuAvailability, canonicalTaijutsuDisruptDefense,
  canonicalTaijutsuHit, canonicalTaijutsuMiss, canonicalTaijutsuPower, canonicalTaijutsuPreview,
  canonicalTaijutsuSetup, resolveCanonicalTaijutsuEscape
} from './canonicalTaijutsu.js';
import {bodyFlickerAvailable,bodyFlickerPlan,executeBodyFlicker,expireFlickerEvasion,flickerEvasion,flickerOpening,isBandMovementAction,spendFlickerEvasion} from './bodyFlicker.js';
import {steamAccuracyPenalty} from './steamZones.js';
import {fireIntensity,reedIsletShallows} from './fireEnvironment.js';
import {phoenixVolleyForTarget} from './fireTechniques.js';
import {CINDER_UTILITIES,cinderCommands,cinderReason,placeCinderMine,inspectCinder,disarmCinder,detonationTarget,detonateMine} from './cinderMines.js';
import {placeFireWall} from './fireWall.js';
import {terrainReason,terrainChoice,placeSlickGround,shiftGround,placeStaticField,staticFieldPlan,staticFieldReason} from './elementalTerrain.js';
import {sparkDamage,sparkAccuracyModifier,lightningConductive,lightningNumbChance,lightningPrecision,isWetForLightning} from './canonicalLightning.js';
import { recordTerrainFollowupPractice } from './terrainFollowupLearning.js';
import { recordQueuedFusionPractice } from './queuedFusionLearning.js';
import {recordFirestormOverlap} from './firestormLearning.js';
import {packMomentum,houndingRetreat,clearPackGuard} from './dogAdvanced.js';
import {applyInstantAdvance} from './instantDelay.js';
import {linkedOpeningApplies,commandedStrikeApplies,huntOrderApplies} from './combatConditions.js';
import {cocoonEligible,applyCocoon,placeSanctuary,sanctuaryBand} from './sanctuarySlug.js';
import {applyColony} from './colonySlug.js';
import {snarePlan,executeSnare,isBound,massBonus,massAllows} from './renga.js';
import {MORO_STRIKE,pursuitPlan,shedBonus,spendShed,shedRetreat} from './snakeAdvanced.js';
import {frogPlan,moveFrogGroup} from './frogTransport.js';
import {activeOil,oilAt,oilBonus,placeOil,consumeOil} from './oilTerrain.js';
import {withdrawalPlan,applyWithdrawal} from './smokeWithdrawal.js';
import {INTERCEPTION_THRUST} from './staffTechniques.js';
import {arsenalPower,arsenalReason,spendArsenal} from './arsenalCombat.js';
import {storageDrawReason,storageDrawSelection,drawStoredWeapon} from './arsenalScrolls.js';
import {chakraBladePower} from './chakraBladeCombat.js';
import {fanReactionReady,fanScreenChoice,placeFanScreen,fanScreenPenalty,windAmplification} from './warFanDefense.js';
import {fanWindPower} from './warFanCombat.js';
import {chainStage,chainSlowed} from './chainSequences.js';
import {sealingPower} from './sealing.js';
import {swordDeflectionEligible,resolveSwordDeflection} from './swordDefense.js';
import {QUICKDRAW_COUNTER,swordReady,quickdrawBonus} from './swordTechniques.js';
import {removableWeapon,disarmBlocks} from './equipmentControl.js';
import {vaultReady,staffEvasion,staffReply,disarmChance} from './staffReactions.js';
import {tagBlastPlan,blastPower,tagPlacement,blastRecipient,isTagBlast} from './tagKunai.js';
import {adaptiveReady,adaptiveAttackBonus,kunaiReplyAction,kunaiDeflectionEligible,kunaiDeflectionChance,resolveKunaiDeflection} from './kunaiTechniques.js';
import {commitSenbon,senbonRiders,senbonChoices,senbonDisruptionChance} from './senbonTechniques.js';
import {ricochetPath,ricochetEnvironment,simpleCoverPenalty,ricochetComplexity} from './ricochet.js';
import {shurikenPower,shurikenAccuracy,shurikenAttempts,projectilePacket,shurikenScore} from './shurikenTechniques.js';
import {withProjectileChoice,wireTripLineCommand,wireRestraintChance,wireRestraintQuality} from './canonicalWeaponArts.js';
import {trapMove,spendTrapSupplies} from './ninjaTools.js';
import {quickSwapReason} from './readyWeapons.js';
import {placeToolField,clearSmokeField,toolFieldChoice,smokePenalty,resolveToolMovement} from './toolFields.js';
import {feintPower,feintAccuracy,flashChance,weaponOpeningApplies,toolsReason,spendOwnedMaterial,readyOwnedCount} from './ninjaTools.js';
import {chakraLockTarget,lockedTechnique,lockdownBand,lockdownTargets,capstoneChance,applySealingArray} from './sealingCapstones.js';
import {selectedSealBreak,sealBreakChance,removeSelectedSeal} from './sealBreak.js';
import {reserveReleaseReason,releaseChakraReserve} from './chakraReserve.js';
import {sealingActionCost,consumeSealingAnchor,sealingAnchorReady,suppressionChance,sealMetadata,chakraOutput,suppressedOutput,dampeningChoice,dampeningFactor} from './sealing.js';
import {applyEliteSensory,commitCoordinated} from './eliteSensory.js';
import {syncBattlefield} from './sensory.js';
import {tacticalEvasion,consumeAdvance,applyTacticalAdvance,applyHunterLock,consumeHunter} from './sensoryAdvance.js';
import {markAdvanced,preparePrediction,predictionReady,basicAttackCandidate,counterActorReady,castReadReport,castReadText,predictionRecipient,interruptibleCast,castReadInterruptChance} from './advancedSensory.js';
import {castRiderInterruptChance} from './handSignTimeline.js';
import {recordCombatAttribute,recordCompletedMissionCast,recordHeldMissionCast} from './missionAttributeEvidence.js';
import {isJutsuProficiencyEligible} from './jutsuProficiency.js';
import {formationPlanForAction,formationMode,formationBandOf} from './formation.js';
import {stealthTargetValid,applyStealthAction,ambushProfile,commitStealthAction,breakHidden,squadVeilPlan} from './stealth.js';
import {criticalProfile,rollCritical,openingProfile,consumeOpening,markOpening,applyRoute} from './criticalCombat.js';
import {relayTargetValid,relayAccuracy,commitRelayAttempt,commitRelayCallout,applyRelayAction} from './sensoryRelay.js';
import {applySensoryAction,sensoryTargetValid,sensoryVisibleTo,canonicalPulseRadius,signatureSuppressionPower} from './sensory.js';
import {puppetSource,shelterDamage,applyPuppetBind,puppetBindChance,cleanPuppetEffects} from './puppetEffects.js';
import {activePuppet,puppetActor,puppetReason,puppetStepPlan,puppetAttackValue,puppetPhysicalReduction,puppetScore,normalizePuppets} from './puppetry.js';
import {effectiveValue} from './medicalMath.js';
import {tetherPlan,threadPlan,applyThread} from './chakraThread.js';
import {screenPenalty,deflectionEligible,deflectionChance,deflectionStrength,resolveDeflection} from './windDefense.js';
import {gustStepPlan,moveThroughWindPath,pullDestination,windPullChance,windMoveRead} from './windMovement.js';
import {
  chartedAttackCover,chartedCoverPoint,damageChartedCover,applyChartedDisplacement,chartedDisplacementPlan,chartedPosition,chartedTileKey,chartedTileLabel,chartedSurveyedTiles,chartedTilesInSight,chartedVisible,isChartedBattlefield
} from './chartedBattlefield.js';
import {
  adaptChartedAction,applyChartedHazard,chartedHazardMessage,CHARTED_PULL_STEPS,chartedActionUnavailable,chartedAreaPlan,chartedAreaRecipients,placeChartedEarthWall
} from './chartedCombat.js';
import {illusionStat,falseOpeningBonus,fearResistance,focusAccuracyPenalty,footingAccuracyPenalty,footingEvasionPenalty} from './illusionStats.js';
import {wallAction,wallReason,wallBand,wallFor,absorbBandWall,createBandWall,wallClock,wallIntegrityFor,wallName} from './bandWalls.js';
import {chakraGuardValue} from './chakraDefense.js';
import {toxinTargetValid,prepareCoating,deliverCoating,assessToxin,antitoxinTreatment} from './toxinCombat.js';
import {chosenToxinCarrier,coatingAttempt,toxinMaterialCost} from './toxinState.js';
import {medicalAttackValue,medicalEffectChance} from './medicalMath.js';
import {anatomicalAccess,diagnosePatient,mysticalPalmPlan,SCALPEL_MARGIN,scalpelAttackValue,scalpelExecution,settleMysticalPalm} from './medicalPrecision.js';
import {applyInstantDelay} from './instantDelay.js';
import {isAdvancedGenjutsu,genjutsuTargetEligible,applyIllusionPackage,attemptGenjutsuRelease,releaseChances} from './advancedGenjutsu.js';
import {contradictCorridors,genjutsuContestModifier,phantomDoubleChance} from './canonicalGenjutsu.js';
import {focusPreparation,focusInterruptChance,settleFocusInterrupt} from './canonicalGenjutsuInterruption.js';
import {hitCount,defenseVulnerability,pushDestination} from './expansionCombat.js';
import {frontmostBandEligible,isBandAttack,commitBandTargets,remainingBandTargets,bandTargetEligible,bandChoices,chainScales,adjacentChainLink} from './bandTargets.js';
import { isSummonSupport, supportPlan, supportSummary, purifiable } from './summonSupport.js';
import {medicalExtractionPlan,painSuppressionDamage} from './medicalSupport.js';
import {clinicalTreatmentPlan} from './canonicalMedicalSupport.js';
import { campaignFighterUnavailable, campaignStartingHp } from './hospitalCare.js';
import { missionFieldAllies } from './missionDeployment.js';
import {startingDisciplines} from './startingDisciplines.js';
import { routeSummonPacket, absorbSummonBarrier, riposteAction, spendReaction } from './summonGuard.js';
import {joninAttribute} from './joninAttributes.js';
import {isShurikenFan,fanChoices,validFanTargets} from './shurikenFan.js';
import {disguiseContext,disguiseChoice,prepareDisguise,disguiseSummary,disguiseRedirect,consumeDisguise} from './transformation.js';
import {isBeginnerIllusion,exposurePenalty,recordIllusionExposure,accuracyPenalty,consumeVeilAttempt,illusionOptions,illusionRead} from './beginnerGenjutsu.js';
import {pursuitAccuracy,bracedMultiplier,hasOrdinaryGuard,physicalInteraction} from './physicalRefinements.js';
import {applyTaijutsuDefenseHit,consumeGuardCounter,guardCounterFor,guardCounterPrecision,GUARD_BREAKER_MISS_DELAY,prepareCounterstep,resolveCounterstep,taijutsuDefenseRead} from './canonicalTaijutsuDefense.js';
import {elementalTargetReason,elementalInteraction} from './elementalInteractions.js';
import {clonePlan,clonePlanLabel,applyClonePlan,prepareSubstitution,substitutionLabel,divertToClone,substituteHit,guardDamage,academyDefenseSummary} from './academyDefenses.js';
import {medicalHealing,attackAccuracyBonus,calledOpeningApplies,dustMarkApplies,breakQuietPreparations,CONDITIONS,supportTargetValid,removeCondition,poisonHealing,damageFactor,defenseFactor,defenseReduction,accuracyBonus,accuracyBuffApplies,wetMultiplier,directHitConditions,burnTick} from './combatConditions.js';
import {conditionDisclosed,hasCondition,applyCondition,statusId,canCure,cureCondition,cooldownRemaining,coordinationOpeningApplies,meterSpeed} from './combatConditions.js';
import { trainingCombatBonuses } from './trainingIntegration.js';
import { combatGearStats } from './combatGearStats.js';
import { readyToolSupplies } from './equipment.js';
import {
  buildEnemyCombatProfile,
  buildGeninCombatProfile,
  buildJoninCombatProfile,
  missingEquipment,
  techniqueById
} from './techniques.js';
import {
  createCombatItemInventory,
  defaultProjectileSupplies,
  itemById,
  itemRows,
  projectileCostLabel,
  projectileShortage,
  spendProjectileSupply
} from './fieldInventory.js';

const PRIORITY_VALUE = { Weak: 64, Standard: 72, Strong: 82, Exceptional: 92 };
const DISCIPLINE_KEYS = ['Ninjutsu', 'Taijutsu', 'Genjutsu'];

const ELEMENT_BEATS = {
  Fire: 'Wind',
  Wind: 'Lightning',
  Lightning: 'Earth',
  Earth: 'Water',
  Water: 'Fire'
};

const ENEMY_TEMPLATES = [
  {
    id: 'road-scout', name: 'Roadside Scout', role: 'Scout', affinity: 'Wind',
    stats: { Vitality: 44, Strength: 43, Agility: 58, Chakra: 39, Control: 43, Perception: 55, Resolve: 45 },
    disciplines: { Ninjutsu: 42, Taijutsu: 52, Genjutsu: 38 }, tool: 61
  },
  {
    id: 'road-bruiser', name: 'Roadside Bruiser', role: 'Bruiser', affinity: 'Earth',
    stats: { Vitality: 58, Strength: 61, Agility: 40, Chakra: 35, Control: 38, Perception: 42, Resolve: 54 },
    disciplines: { Ninjutsu: 35, Taijutsu: 65, Genjutsu: 30 }, tool: 38
  },
  {
    id: 'road-trickster', name: 'Roadside Trickster', role: 'Trickster', affinity: 'Lightning',
    stats: { Vitality: 46, Strength: 39, Agility: 51, Chakra: 54, Control: 58, Perception: 52, Resolve: 48 },
    disciplines: { Ninjutsu: 58, Taijutsu: 40, Genjutsu: 61 }, tool: 46
  }
];

function clamp(value, min = 0, max = 9999) {
  return Math.max(min, Math.min(max, value));
}

function priorityStat(jonin, key) {
  return joninAttribute(jonin, key);
}

function maxTool(student) {
  return Math.max(35, ...Object.values(student?.hidden?.toolFamiliarity || {}));
}

function makeAllyFromStudent(student) {
  const baseStats = { ...(student.hidden?.attributes || {}) };
  const stats = combatGearStats(baseStats, student.equipmentLoadout);
  const training = trainingCombatBonuses(student);
  const disciplines = Object.fromEntries(Object.entries(student.hidden?.disciplineAptitudes || {}).map(([key, value]) => [key, Math.min(100, value + (training.disciplines[key] || 0))]));
  const maxHp = Math.round(70 + (stats.Vitality || 48) * 1.7);
  const maxChakra = Math.round(25 + (stats.Chakra || 48) * 1.1);
  const combatProfile = buildGeninCombatProfile(student);
  const visibleAffinity = student?.visible?.affinity;
  return {
    id: student.id,
    side: 'ally',
    kind: 'genin',
    name: student.name,
    role: 'Genin',
    sourceStudent: student,
    baseStats,
    stats,
    disciplines,
    tool: Math.min(100, maxTool(student) + training.weapons),
    training,
    equipment: combatProfile.equipment,
    supplies: readyToolSupplies(student.equipmentLoadout),
    actions: combatProfile.actions,
    affinity: student?.hidden?.affinity || null,
    affinityKnown: !!visibleAffinity && visibleAffinity !== 'Untested',
    coreTrait: student.hidden?.coreTrait || 'Unknown',
    hp: campaignStartingHp(student, maxHp),
    maxHp,
    chakra: maxChakra,
    maxChakra,
    guarding: false,
    weakened: 0,
    weakenedLabel: null,
    pose: 'idle'
  };
}

function makeJonin(jonin) {
  const baseStats = Object.fromEntries([
    'Vitality', 'Strength', 'Agility', 'Chakra', 'Control', 'Perception', 'Resolve'
  ].map(key => [key, priorityStat(jonin, key)]));
  const stats = combatGearStats(baseStats, jonin?.equipmentLoadout);
  const disciplines = startingDisciplines(jonin);
  const maxHp = Math.round(80 + stats.Vitality * 1.8);
  const maxChakra = Math.round(35 + stats.Chakra * 1.2);
  const combatProfile = buildJoninCombatProfile(jonin);
  return {
    id: 'player-jonin', side: 'ally', kind: 'jonin', name: jonin?.name?.trim() || 'Jonin (You)', role: `${jonin?.primary || 'Ninja'} Sensei`,
    ...(jonin?.puppetEquipment?{puppetState:{...jonin.puppetEquipment,deployed:false,controlLost:false},puppetryProficiency:jonin.puppetryProficiency||0}:{}),
    sensoryProficiency:jonin?.sensoryProficiency||0,jonin, baseStats, stats, disciplines, tool: jonin?.specialty === 'Ninja Tools' ? 92 : 72,
    equipment: combatProfile.equipment, supplies: readyToolSupplies(jonin?.equipmentLoadout), actions: combatProfile.actions,
    affinity: jonin?.affinity || null, affinityKnown: true,
    coreTrait: null, hp: campaignStartingHp(jonin, maxHp), maxHp, chakra: maxChakra, maxChakra,
    guarding: false, weakened: 0, weakenedLabel: null, pose: 'idle'
  };
}

function makeEnemy(template, index) {
  const stats = { ...template.stats };
  const maxHp = Math.round(62 + stats.Vitality * 1.55);
  const maxChakra = Math.round(20 + stats.Chakra * 0.95);
  const combatProfile = buildEnemyCombatProfile(template.role, template.affinity);
  return {
    id: `${template.id}-${index}`,
    side: 'enemy', kind: 'enemy', name: template.name, role: template.role,
    stats, disciplines: { ...template.disciplines }, tool: template.tool,
    equipment: combatProfile.equipment, supplies: defaultProjectileSupplies(combatProfile.equipment), actions: combatProfile.actions,
    affinity: template.affinity, affinityKnown: false,
    hp: maxHp, maxHp,
    chakra: maxChakra, maxChakra,
    guarding: false, weakened: 0, weakenedLabel: null, pose: 'idle'
  };
}

function initiative(actor) {
  return (actor.stats.Agility || 0) + (actor.stats.Perception || 0) * 0.35 + Math.random() * 8;
}

function living(combatants, side) {
  return combatants.filter(c => c.side === side && c.hp > 0);
}

function winnerFor(state) {
  const escortWinner = lanternEscortWinner(state);
  if (escortWinner !== undefined) return escortWinner;
  const { combatants } = state;
  if (!living(combatants, 'enemy').filter(a=>!a.noIndependentTurn).length) return 'ally';
  if (!living(combatants, 'ally').filter(a=>!a.noIndependentTurn).length) return 'enemy';
  return null;
}

function rebuildOrder(combatants) {
  return combatants.filter(c => c.hp > 0&&!c.noIndependentTurn).sort((a, b) => initiative(b) - initiative(a)).map(c => c.id);
}

export function createCombat(run) {
  const leaderAvailable = !campaignFighterUnavailable(run.jonin);
  const students = run.squad.filter(member => !campaignFighterUnavailable(member) &&
    (leaderAvailable || Number(member.age) >= 18));
  const allies = [...(leaderAvailable ? [makeJonin(run.jonin)] : []), ...students.map(makeAllyFromStudent)];
  const mission = run.missions?.activeMission;
  const deployed = mission && mission.status !== 'accepted';
  const combatants = [...(deployed ? missionFieldAllies(run, allies) : allies), ...ENEMY_TEMPLATES.map(makeEnemy)];
  const order = rebuildOrder(combatants);
  const authoredEnvironment=run?.missions?.activeMission?.environment;
  return normalizeTurn({
    combatants,
    order,
    turnIndex: 0,
    round: 1,
    winner: null,
    log: ['A small group of road thieves blocks the patrol route. This M3 encounter is a non-persistent combat test.'],
    lastImpulse: null,
    elementReads: {},
    formationBlockedBoundaries:structuredClone(run?.missions?.activeMission?.formationBlockedBoundaries||[]),
    formationBoundaryHazards:structuredClone(run?.missions?.activeMission?.formationBoundaryHazards||[]),
    ...(run?.missions?.activeMission?.threadObjects?{threadObjects:structuredClone(run.missions.activeMission.threadObjects)}:{}),
    environment:{blastZones:Object.fromEntries(Object.entries(authoredEnvironment?.blastZones||{}).filter(([k,v])=>/^(ally|enemy):(Front|Mid|Back)$/.test(k)&&typeof v==='string'&&v.length>0)),ricochetPaths:ricochetEnvironment(run?.missions?.activeMission),waterSource:authoredEnvironment?.waterSource===true,groundAvailable:authoredEnvironment?.groundAvailable!==false,
      ...(authoredEnvironment?.stoneAvailable===true?{stoneAvailable:true}:{}),...(authoredEnvironment?.mudAvailable===false?{mudAvailable:false}:{}),
      ...Object.fromEntries(['waterBands','conductiveBands'].filter(key=>Array.isArray(authoredEnvironment?.[key]))
        .map(key=>[key,authoredEnvironment[key].filter(band=>['Front','Mid','Back'].includes(band))])),
    },
    inventory: createCombatItemInventory(run)
  });
}

export function getCurrentActor(state) {
  if (!state || state.winner) return null;
  const id = state.order[state.turnIndex];
  return state.combatants.find(c => c.id === id && c.hp > 0) || null;
}

function normalizeTurn(state) {
  let next = reconcileWaterPrisons(normalizePuppets({ ...state }));
  const winner = winnerFor(next);
  if (!winner && next.winner && next.chartedBattlefield?.lanternEscort) next = { ...next, winner:null };
  if (winner) return normalizePuppets({ ...next, winner });

  let safety = 0;
  while (safety++ < 30) {
    if (next.turnIndex >= next.order.length) {
      next = {
        ...next,
        round: next.round + 1,
        order: rebuildOrder(next.combatants),
        turnIndex: 0
      };
    }
    const id = next.order[next.turnIndex];
    const actor = next.combatants.find(c => c.id === id);
    if (actor?.hp > 0) {
      const prepared=expireFlickerEvasion(actor);
      return prepared===actor?next:{...next,combatants:next.combatants.map(member=>member.id===id?prepared:member)};
    }
    next = { ...next, turnIndex: next.turnIndex + 1 };
  }
  return next;
}

function actionForActor(actor, id) {
  const learned=actor?.actions?.find(action => action.id === id);
  const tripLine=wireTripLineCommand(actor);
  const waterCommand=waterPrisonCommands(actor).find(action=>action.id===id);
  return prepareWaterAction(actor,withProjectileChoice(actor,learned || waterCommand || (tripLine?.id===id?tripLine:null) || CINDER_UTILITIES.find(m=>m.id===id) || techniqueById(id) || null));
}

export function actionById(id, actor = null) {
  return actionForActor(actor, id) || techniqueById(id);
}

function hasConfirmedAffinitySynergy(actor, action) {
  return !!(actor?.affinityKnown && actor?.affinity && action?.element && actor.affinity === action.element);
}

function effectiveActionCost(actor, action) { return sealingActionCost(actor,action); }

function elementRelation(attackingElement, defendingAffinity) {
  if (!attackingElement || !defendingAffinity) return 'neutral';
  if (ELEMENT_BEATS[attackingElement] === defendingAffinity) return 'advantage';
  if (ELEMENT_BEATS[defendingAffinity] === attackingElement) return 'resisted';
  return 'neutral';
}

function elementMultiplier(relation) {
  if (relation === 'advantage') return 1.25;
  if (relation === 'resisted') return 0.8;
  return 1;
}

function elementReadFor(state, target, action) {
  if (!action?.element || !target) return null;
  return target.elementBarrier?elementRelation(action.element,target.elementBarrier.element):'neutral';
}

function attackValue(actor, action) {
  const s = actor.stats;
  const d = actor.disciplines;
  const base = action?.basePower || 0;
  let value = 0;
  if(isTagBlast(action)||action.tagBlastPacket)return blastPower(actor,action);
  if(action.chakraBlade)value=chakraBladePower(actor,action);
  else if(action.arsenalAttack)value=arsenalPower(actor,action);
  else if(action.fanWind)value=fanWindPower(actor,action);
  else if(action.canonicalProjectile)value=shurikenPower(actor,action);
  else if(action.canonicalWeapon)value=feintPower(actor);
  else if(action.puppetCommand)value=puppetAttackValue(actor,action);
  else if(action.medicalPrecisionStrike)value=scalpelAttackValue(actor,action,illusionStat(actor,'Perception'));
  else if(action.medicalDamage)value=medicalAttackValue(actor,action);
  else if(action.sparkPrecision)value=sparkDamage(actor,action);
  else if (action?.formula === 'taijutsu') value = canonicalTaijutsuPower(actor, action) ?? (base + (s.Strength || 45) * 0.22 + (d.Taijutsu || 45) * 0.12);
  else if (action?.formula === 'ninjutsu') value = base + (s.Chakra || 45) * 0.22 + (s.Control || 45) * 0.16 + (d.Ninjutsu || 45) * 0.12;
  else if (action?.formula === 'weapon') value = base + (s.Agility || 45) * 0.14 + actor.tool * 0.16;
  else if (action?.formula === 'genjutsu') value = base + (s.Control || 45) * 0.08 + (d.Genjutsu || 45) * 0.08;

  if (value > 0 && hasConfirmedAffinitySynergy(actor, action)) value *= 1.1;
  if(action.taijutsuPrecisionCounter)value+=.1*(guardCounterPrecision(actor)-50);
  const restrained={'low-feint':.25,'guard-break':.6,'double-needle':.5,'spark-flinch':.25,'kindling-touch':.25,'ankle-wash':.25,'wrist-tap':.5,'shoulder-check':.65,'hilt-check':.65,'gravel-rise':.3,'water-splash':.3,'cinder-flick':.35,'static-pulse':.4,'fan-the-embers':.3,'numbing-touch':.15};
  return action.basePower>0?chakraOutput(actor,action,value)*(isShurikenFan(action)?.6:1)*(action.damageScale??restrained[action.id]??1)*damageFactor(actor,action)*bracedMultiplier(actor,action):0;
}

export function thunderCurrentOutput(actor, action, coordination = 1) {
  // A synchronized cast uses the normal Lightning output. Coordination can add to it.
  return attackValue(actor, action) * Math.max(1, coordination);
}

function shockwaveKnockbackChance(actor,target,action){
  if(target.controlImmune)return 0;
  const pressure=.55*effectiveValue(actor.stats?.Chakra)+.45*effectiveValue(illusionStat(actor,'Control'));
  const resistance=.55*effectiveValue(target.stats?.Strength)+.45*effectiveValue(illusionStat(target,'Resolve'));
  return Math.round(clamp(60+.6*(pressure-resistance)-massBonus(target,action),5,95));
}

function accuracyFor(actor, target, action, state, enhancedChain = null) {
  if(action?.chakraShockwave)return 100;
  if(action?.id==='chakra-suppression-seal')return suppressionChance(actor,target);
  if (!target || action?.targetType === 'self') return 100;
  const s = actor.stats;
  const armorAgility=stoneArmorAgility(target);
  const t=armorAgility?{...target.stats,Agility:Math.max(1,Number(target.stats?.Agility??50)-armorAgility)}:target.stats;
  const d = actor.disciplines;
  let chance = (action?.accuracyBase ?? 92)+pursuitAccuracy(actor,target,action);
  if(action.medicalPrecisionStrike)chance+=.25*(scalpelExecution(actor,illusionStat(actor,'Perception'))-effectiveValue(t.Agility));
  else if (action?.formula === 'taijutsu') chance += (illusionStat(actor,'Perception') - (t.Agility || 50)) * 0.18 + ((d.Taijutsu || 50) - 50) * 0.06;
  if(action.taijutsuPrecisionCounter)chance+=.12*(guardCounterPrecision(actor)-50);
  if(action.sparkPrecision) chance+=sparkAccuracyModifier(actor,target);
  else if (action?.formula === 'ninjutsu') chance += (illusionStat(actor,'Control') - (t.Agility || 50)) * 0.16 + ((d.Ninjutsu || 50) - 50) * 0.06;
  if (action?.formula === 'weapon') chance += (illusionStat(actor,'Perception') - (t.Agility || 50)) * 0.16 + (actor.tool - 50) * 0.06;
  if (action?.formula === 'genjutsu') chance += (illusionStat(actor,'Control') - illusionStat(target,'Resolve')) * 0.18 + ((d.Genjutsu || 50) - 50) * 0.07;
  if(action.puppetCommand){const ranged=action.tags?.includes('Ranged'),execution=(ranged?.4:.5)*effectiveValue(s.Agility)+(ranged?.3:.2)*effectiveValue(illusionStat(actor,'Perception'))+.3*effectiveValue(puppetScore(actor));chance=(action.accuracyBase??88)+.15*execution-.15*effectiveValue(t.Agility);}
  if(action.canonicalProjectile||action.chakraBlade||action.arsenalAttack)chance=shurikenAccuracy({...actor,stats:{...s,Perception:illusionStat(actor,'Perception')}},target,action);
  if(action.canonicalWeapon)chance=feintAccuracy(actor,target);
  if(isTagBlast(action))chance=tagPlacement(actor,target,action);
  if(action.id==='ricochet-throw')chance+=.08*(shurikenScore(actor,action.weaponSkill)-50)-5*ricochetComplexity(ricochetPath(state,actor,target));
  if(action.wireBind)chance+=.15*(wireRestraintQuality(actor)-effectiveValue(t.Agility));
  if(enhancedChain)chance = action.accuracyBase + .15 * (enhancedChain.execution - effectiveValue(t.Agility));
  chance+=quickdrawBonus(actor,action)+(canonicalTaijutsuSetup(actor,target,action)?.accuracy||0);
  if(action.slowedAccuracyBonus&&(hasCondition(target,'slow')||hasCondition(target,'caltrop-slow')||sealingPower(target,'slow')>0))chance+=action.slowedAccuracyBonus;
  chance+=adaptiveAttackBonus(actor,action)-(adaptiveReady(target,action)?10:0);
  const relay=action.relayAttempt?{bonus:action.relayAttempt.bonuses[target.id]||0,penalty:action.relayAttempt.penalties[target.side]||0}:relayAccuracy(actor,target,action);
  const bonus=Math.max(attackAccuracyBonus(actor,target,action),relay.bonus,ambushProfile(actor,target,action).accuracy,flickerOpening(actor,action));
  const disrupted=Number(action.cost)>0&&hasCondition(actor,'anatomical-disruption')&&actor.conditions['anatomical-disruption'].type==='technique';
  const penalty=Math.max(focusAccuracyPenalty(actor),footingAccuracyPenalty(actor,formationMode(action)),accuracyPenalty(actor,target,action),relay.penalty,smokePenalty(state,target,action),steamAccuracyPenalty(state,actor,target,action),simpleCoverPenalty(target,action,state,actor))+shedBonus(target,action)+(disrupted?10:0);
  const evasion=Number(target.training?.evasion||0)+Math.max(tacticalEvasion(target,action),flickerEvasion(target,action,actor))+staffEvasion(target,action)-
    (['taijutsu','weapon'].includes(action.formula)?footingEvasionPenalty(target):0);
  const screen=Math.max(screenPenalty(target,action),fanScreenPenalty(state,actor,target,action),fanReactionReady(target,action)?15:0);
  if(action.projectileChoices||action.finesseDisruption)return Math.round(clamp(chance+bonus-evasion-Math.max(screen,penalty),5,95));
  if(enhancedChain)return Math.round(clamp(chance+bonus-evasion-Math.max(screen,penalty),5,95));
  if(action.puppetCommand)return Math.round(clamp(chance+bonus-evasion-Math.max(screen,penalty),5,95));
  if(screen)return Math.round(clamp(chance+bonus-evasion-Math.max(screen,penalty),60,99));
  return Math.round(clamp(chance + bonus - evasion, 60, 99)) - penalty;
}

function debuffChance(actor, target, action) {
  if (!actor || !target || !action?.debuff) return null;
  if(action.debuff.guaranteed)return 100;
  if(action.puppetCommand)actor={...actor,disciplines:{...actor.disciplines,Taijutsu:puppetScore(actor)}};
  if(action.medicalApplication)return medicalEffectChance(actor,target,action.debuff.baseChance);
  if(action.id==='dust-marker')return hasCondition(target,'wet')?0:100;
  if(fearResistance(target,action)>=100)return 0;
  let modifier = 0;
  if (action.canonicalGenjutsu) modifier = genjutsuContestModifier(actor,target,action);
  else if (action.formula === 'genjutsu') {
    const pressure = illusionStat(actor,'Control') + (actor.disciplines.Genjutsu || 50) * 0.55;
    const resistance = illusionStat(target,'Resolve') + illusionStat(target,'Perception') * 0.35;
    modifier = (pressure - resistance) * 0.45;
  } else if (action.formula === 'taijutsu') {
    const pressure = (actor.stats.Agility || 50) * 0.55 + (actor.disciplines.Taijutsu || 50) * 0.45;
    const resistance = (target.stats.Agility || 50) * 0.45 + (target.stats.Strength || 50) * 0.35 + (target.stats.Resolve || 50) * 0.2;
    modifier = (pressure - resistance) * 0.35;
  } else if (action.formula === 'ninjutsu' && action.element) {
    const pressure = (actor.stats.Control || 50) * 0.6 + (actor.disciplines.Ninjutsu || 50) * 0.4;
    const resistance = (target.stats.Resolve || 50) * 0.45 + (target.stats.Agility || 50) * 0.35;
    modifier = (pressure - resistance) * 0.2;
  }
  return Math.round(clamp(action.debuff.baseChance + modifier - exposurePenalty(target,action) - fearResistance(target,action), 10, 90));
}


const sharedComponentPacket=action=>action?.canonicalWater&&action.basePower>0||['chain-arc','cutting-gale','flame-arc','kunai-fan'].includes(action?.id);
function componentPacketBudget(state,actor,target,action,raw,{linked=false,commanded=false}={}){
 return raw*(1+windAmplification(actor,action))*(1+oilBonus(state,target,action))*(linked?1.15:1)*(commanded?1.1:1)*(1+Number(action.finalDamageBonus||0))*(action.element==='Fire'?fireIntensity(state,target.formationBand||'Front'):1);
}
function componentPersonalFactor(target,action,relation,opening=false){
 const vulnerability=1+defenseVulnerability(target,action);
 const opened=Math.max(opening?1.15:1,vulnerability)/vulnerability;
 const nature=elementMultiplier(relation);
 return opened*(nature===1?1:nature/wetMultiplier(target,action));
}
function componentPacketPreview(state,actor,target,action,routing,redirected){
 return [.88,1.12].map(variance=>{
  const draft=structuredClone(state),recipient=draft.combatants.find(a=>a.id===target.id);
  const opening=['weapon','taijutsu'].includes(action.formula)&&hasCondition(recipient,'off-balance');
  const raw=attackValue(actor,action)*Math.max(openingProfile(actor,target,action).damageMultiplier,ambushProfile(actor,target,action).damage)*variance*(actor.weakened>0?.7:1);
  const budget=componentPacketBudget(state,actor,target,action,raw,{linked:linkedOpeningApplies(actor,target,action),commanded:commandedStrikeApplies(actor,action)});
  const packet=resolveElementalPacket(draft,recipient,action,budget,[],{applyHP:false,mitigation:puppetPhysicalReduction(recipient,action),damageTaken:componentPersonalFactor(recipient,action,elementReadFor(state,target,action),opening)*(routing.markedGuard||1)});
  return packet.substituted?0:shelterDamage(draft.combatants,recipient,action,packet.damage,[],redirected);
 });
}

function baseDamageRange(actor, target, action) {
  if (!actor || !target || action?.targetType === 'self' || !action?.basePower) return [0, 0];
  let base = attackValue(actor, action)*Math.max(openingProfile(actor,target,action).damageMultiplier,ambushProfile(actor,target,action).damage);
  base*=canonicalTaijutsuSetup(actor,target,action)?.damage||1;
  if (actor.weakened > 0) base *= 0.7;
  const opening=action.basePower>0&&['taijutsu','weapon'].includes(action.formula)&&hasCondition(target,'off-balance');
  base*=Math.max(opening?(action.id==='driving-strike'?1.2:1.15):1,1+defenseVulnerability(target,action))-Math.max(defenseReduction(target,action),puppetPhysicalReduction(target,action));
  base*=wetMultiplier(target,action);
  base=guardDamage(target,action,base);
  return [Math.max(1, Math.round(base * 0.88)), Math.max(1, Math.round(base * 1.12))];
}

function multiHitPreview(actor,target,action,markedGuard=false,state=null,redirected=false,firstPacketOnly=false){
 const sequenceRoot=action.chainSequence?{...action,sequenceWasSlowed:action.sequenceWasSlowed??chainSlowed(target)}:action;
 return [.88,1.12].map(variance=>{
  const shelterSequence={},actors=structuredClone(state?.combatants||[target]);let recipient={...target,conditions:structuredClone(target.conditions||{})},total=0;actors.splice(actors.findIndex(a=>a.id===target.id),1,recipient);const walls=structuredClone(state?.bandWalls||{});
  for(let i=0;i<(firstPacketOnly?1:hitCount(action));i++){
   if(sequenceRoot.chainSequence)action=chainStage(sequenceRoot,i);
   action=projectilePacket(action,action.previewOriginal!==false&&i===0);
   let damage=attackValue(actor,action)*Math.max(openingProfile(actor,target,action).damageMultiplier,ambushProfile(actor,target,action).damage)/hitCount(action)*variance*(actor.weakened>0?.7:1);
   const opening=hasCondition(recipient,'off-balance');
   damage*=Math.max(opening?1.15:1,1+defenseVulnerability(recipient,action))-defenseReduction(recipient,action);
   const activeWall=wallFor(walls,recipient,action,wallClock(state));
   damage=guardDamage(recipient,action,activeWall?absorbBandWall(walls,recipient,action,damage,wallClock(state)):damage);
   damage=Math.max(activeWall?0:1,Math.round(damage));
   if(recipient.substitutionPrepared){const escape=substituteHit(recipient,action,damage);recipient=escape.target;if(escape.escaped)break;}
   if(opening)recipient=removeCondition(recipient,'off-balance');
   recipient.guarding=false;recipient.guardSource=null;
   damage=absorbSummonBarrier(recipient,damage,[],{...state,combatants:actors},action);damage=Math.round(damage*dampeningFactor(state,recipient,action));
   if(markedGuard)damage=Math.round(damage*markedGuard);
   damage=painSuppressionDamage(recipient,damage,{consume:true});
   damage=shelterDamage(actors,recipient,action,damage,[],redirected,shelterSequence);
   damage=Math.round(damage*(1+windAmplification(actor,action)));
   damage=Math.round(damage*(1+oilBonus(state,recipient,action)));
   total+=action.finalDamageBonus?Math.round(damage*(1+action.finalDamageBonus)):damage;Object.assign(recipient,directHitConditions(recipient,action,damage));
  }
  return total;
 });
}

function rawPreviewDamageRange(state, actor, target, action) {
 if(wallFor(state?.bandWalls,target,action,wallClock(state))){
  const raw=rawPreviewDamageRange({...state,bandWalls:{}},actor,{...target,guarding:false},action);
  return raw.map(n=>Math.max(0,Math.round(guardDamage(target,action,absorbBandWall(structuredClone(state.bandWalls),target,action,n,wallClock(state))))));
 }

  const [baseMin, baseMax] = baseDamageRange(actor, target, action);
  if (!action?.element || !baseMax) return [baseMin, baseMax];

  const knownRelation = elementReadFor(state, target, action);
  if (knownRelation) {
    const barrier=elementMultiplier(knownRelation);
    const multiplier = barrier===1?1:barrier/wetMultiplier(target,action);
    return [Math.max(1, Math.round(baseMin * multiplier)), Math.max(1, Math.round(baseMax * multiplier))];
  }

  return [Math.max(1, Math.round(baseMin * 0.8)), Math.max(1, Math.round(baseMax * 1.25))];
}

function previewDamageRange(state,actor,target,action){return rawPreviewDamageRange(state,actor,target,action);}

function elementPreviewLabel(state, target, action) {
  if (!action?.element) return null;
  const relation = elementReadFor(state, target, action);
  if (relation === 'advantage') return 'Observed Advantage';
  if (relation === 'resisted') return 'Observed Resistance';
  if (relation === 'neutral') return 'Observed Neutral';
  return 'Unknown — estimate includes possible nature interaction';
}

function disabledReason(actor, action, state=null) {
  if(terrainReason(state,actor,action))return terrainReason(state,actor,action);
  if(state&&cinderReason(state,actor,action))return cinderReason(state,actor,action);
  if(action?.id==='moro-shed-skin')return 'Optional reaction; configure Shed Skin outside the action menu.';
  if(state&&action?.effect==='moro-pursuit'&&!pursuitPlan(state,actor))return 'No legal pursuit path (Bind,barrier or movement limit).';
  if(action?.effect==='sealing-reserve'&&reserveReleaseReason(actor))return reserveReleaseReason(actor);
  if (!actor || !action) return 'No active fighter.';
  if(waterPrisonActionBlocked(actor,action.id))return 'Water Prison restricts this fighter’s actions.';
  const earthReason=earthTechniqueReason(state,actor,action);
  if(earthReason)return earthReason;
  if(state&&action.earthRestraint&&!state.combatants.some(target=>earthControlTarget(actor,target)))return 'No targetable grounded enemy.';
  const taijutsuReason=canonicalTaijutsuAvailability(actor,action);
  if(taijutsuReason)return taijutsuReason;
  if(action.groupConcealment&&!action.requiresAny.some(id=>actor.actions?.some(move=>move.id===id)))return 'Requires a learned Chakra Suppression.';
  if(action.chakraShockwave&&state&&!bandChoices(state,actor,action).length)return 'No visible or Detected enemy in shockwave range.';
  if(action.id==='guard-counter'&&action.reactionOnly)return 'Automatic reaction after a successful ordinary Guard or weapon parry.';
  if(action.canonicalGenjutsu){
    const known=id=>actor.actions?.some(move=>move.id===id);
    if(action.requires&&!known(action.requires))return 'Requires its learned Genjutsu prerequisite.';
    if(action.requiresAny&&!action.requiresAny.some(known))return 'Requires a learned Genjutsu predecessor.';
    if(state&&action.id==='ally-release'&&!state.combatants.some(target=>supportTargetValid(actor,target,action,state)))
      return 'No nearby ally has a detected releasable illusion.';
  }
  if(action.minimumSensory&&Number(actor.sensoryProficiency||0)<action.minimumSensory)return `Requires Sensory Arts ${action.minimumSensory}+.`;
  if(action?.id==='quick-swap')return quickSwapReason(actor);
  if(arsenalReason(state,actor,action))return arsenalReason(state,actor,action);
  if(action.effect==='storage-draw'&&storageDrawReason(state,actor,action))return storageDrawReason(state,actor,action);
  if(toolsReason(state,actor,action))return toolsReason(state,actor,action);
  if(lockedTechnique(actor,action))return 'Chakra Seal blocks Chakra-costing techniques.';
  if(action.oncePerEncounter&&actor.encounterUses?.[action.id]&&!action.reservedExecution)return 'Already used this encounter.';
  if(state&&puppetReason(state,actor,action))return puppetReason(state,actor,action);
  if(action?.effect==='gust-step'&&!['Front','Mid','Back'].some(b=>gustStepPlan(state,actor,{committedGustBand:b})))return 'No legal Gust Step destination (movement limit, Bind or boundary).';
  if(isBandMovementAction(action)&&!bodyFlickerAvailable(state,actor,action)){
    if(action.id==='lightning-step')return 'No legal Lightning Step route (movement limit, Bind, or boundary).';
    return action.id==='burst-step'?'No legal Burst Step route (movement limit, Bind or boundary).':'No legal Body Flicker route (movement limit, Bind, boundary or ally load).';
  }
  if(staticFieldReason(state,actor,action))return staticFieldReason(state,actor,action);
  if(action.effect==='chakra-thread'&&state&&!threadPlan(state,actor,action))return 'No legal authored light-object interaction.';
  if(wallReason(state,actor,action))return wallReason(state,actor,action);
  const cooldownKey=action.cooldownKey||action.id;
  if(action.effect==='pivot'&&cooldownRemaining(actor,cooldownKey)>action.cooldown)return 'Cooldown: finish this action, then two own turns.';
  if(!action.reservedExecution&&cooldownRemaining(actor,cooldownKey)>0)return `Cooldown: ${cooldownRemaining(actor,cooldownKey)} own turn(s).`;
  if(action.effect==='pivot'&&!canCure(actor,'off-balance'))return 'Requires physical Off-Balance.';
  if(action.clinicalTreatment&&state&&!state.combatants.some(target=>clinicalTreatmentPlan(actor,target,action)))return 'No eligible same-band patient.';
  if(action.effect==='transformation'&&state&&!disguiseContext(state,actor))return 'Choose a living disguise model and observer.';
  if(action.effect==='clone'&&state&&!clonePlan(state,actor,action.committedClonePriority||actor.clonePriority))return 'Choose a conscious ally to protect.';
  if(action.effect==='toxin-coat'&&state&&!state.combatants.some(t=>toxinTargetValid(actor,t,action)))return 'Requires an accessible same-band compatible carrier.';
  if(action.material&&state&&Number(state.inventory?.[action.material]||0)<toxinMaterialCost(action))return `Requires a carried ${itemById(action.material)?.label||action.material}.`;
  if(disarmBlocks(actor,action))return 'Disarmed: required weapon unavailable.';
  if(action.requiresReadyBlade&&!swordReady(actor))return 'Requires a Ready Sword.';
  const missing = missingEquipment(actor, action);
  if (missing.length) return `Requires equipped ${missing.join(' + ')}.`;
  const shortages = projectileShortage(actor.supplies, action.projectilePaid?{projectileCost:{}}:action);
  if (shortages.length) {
    return `Out of ${shortages.map(entry => entry.kind).join(' + ')} supply.`;
  }
  const cost = effectiveActionCost(actor, action);
  if (actor.chakra < cost) return `Needs ${cost} chakra.`;
  return null;
}

function canUse(actor, action) {
  return !disabledReason(actor, action);
}

function displayAction(actor, action) {
  const cost = effectiveActionCost(actor, action);
  return {
    ...action,
    baseCost: action?.cost || 0,
    cost,
    supplyCost: [projectileCostLabel(action),action.material?(action.friendlyBand?'1 Antidote per selected ally':`${toxinMaterialCost(action)} ${itemById(action.material)?.label||action.material}`):null].filter(Boolean).join(' + ')||null,
    affinitySynergy: hasConfirmedAffinitySynergy(actor, action)
  };
}

// Terrain has no evasion, resistances or on-hit riders. The entire direct
// technique strikes the first obstacle, including the hit that breaks it.
function coverImpact(actor, action, cover, variance) {
  const force = attackValue(actor, action) * (actor.weakened > 0 ? .7 : 1) *
    (1 + windAmplification(actor, action)) * (1 + Number(action.finalDamageBonus || 0)) *
    (commandedStrikeApplies(actor, action) ? 1.1 : 1);
  return Math.min(cover.hp, Math.max(1, Math.round(force * variance)));
}

export function getActionPreview(state, actorId, actionId, targetId, { forecast = false } = {}) {
  if (!state) return null;
  const actor = state.combatants.find(c => c.id === actorId);
  let target = state.combatants.find(c => c.id === targetId);
  let sourceAction = wallAction(actionForActor(actor, actionId),state);
  if(waterPrisonActionBlocked(actor,actionId))return null;
  const cover = chartedAttackCover(state, actor, sourceAction, targetId);
  if (cover) {
    if (disabledReason(actor, sourceAction, state)) return null;
    return { action: displayAction(actor, sourceAction), target: target || cover, cover, hitChance: 100,
      minDamage: coverImpact(actor, sourceAction, cover, .88), maxDamage: coverImpact(actor, sourceAction, cover, 1.12) };
  }
  if (chartedCoverPoint(targetId)) return null;
  if(sourceAction?.canonicalWater){
    if(disabledReason(actor,sourceAction,state)||!waterTargetValid(actor,target,sourceAction))return null;
    const details=waterActionPreview(state,actor,target,sourceAction);
    if(details)return {action:displayAction(actor,sourceAction),target:target||actor,minDamage:0,maxDamage:0,...details};
  }
  if(sourceAction?.chakraShockwave){
    const ids=bandChoices(state,actor,sourceAction);
    if(!ids.length||targetId&&!ids.includes(targetId))return null;
    target=state.combatants.find(member=>member.id===(targetId||ids[0]));
  }
  if(sourceAction?.canonicalEarth&&disabledReason(actor,sourceAction,state))return null;
  if(sourceAction?.earthRestraint){
    const plan=earthRestraintPlan(actor,target,sourceAction);
    if(!plan)return null;
    const supportLabel=sourceAction.earthRestraint==='mud'
      ? `Slow 20% for 2 target turns · ${plan.rootChance}% chance to also Bind for 1 target turn`
      : 'Movement-only Bind for 1 target turn';
    return {action:displayAction(actor,sourceAction),target,minDamage:0,maxDamage:0,hitChance:plan.chance,supportLabel};
  }
  if(sourceAction?.effect==='anchored-ground'){
    const band=anchorGroundBand(actor,sourceAction),recipients=anchoredGroundRecipients(state,actor,band);
    return recipients.length?{action:displayAction(actor,sourceAction),target:actor,minDamage:0,maxDamage:0,hitChance:100,
      supportLabel:`${band} · protects ${recipients.map(member=>member.name).join(', ')} from one hostile forced move for 2 target turns`}:null;
  }
  if(sourceAction?.effect==='stone-armor'){
    const shell=stoneArmorProfile(actor);
    return {action:displayAction(actor,sourceAction),target:actor,minDamage:0,maxDamage:0,hitChance:100,
      supportLabel:`Physical damage −${Math.round(shell.power*100)}% · ${shell.integrity} integrity · Agility −${shell.agilityPenalty} · +5 recovery per band`};
  }
  if((sourceAction?.projectileChoices||sourceAction?.finesseDisruption)&&disabledReason(actor,sourceAction,state))return null;
  if(sourceAction?.effect==='wire-snare-field'){
    const {boundary}=toolFieldChoice(actor,sourceAction,state);
    return {action:displayAction(actor,sourceAction),target:actor,minDamage:0,maxDamage:0,hitChance:100,
      supportLabel:`Enemy ${boundary.replace('-', ' ↔ ')} · one trigger · two subsequent turns`};
  }
  if(sourceAction?.effect==='tag-volley'){
    const plan=tagBlastPlan(state,actor,sourceAction,targetId);
    if(!plan)return null;
    const anchor=state.combatants.find(fighter=>fighter.id===plan.primary);
    const [minDamage,maxDamage]=previewDamageRange(state,actor,target,sourceAction);
    const occupants=plan.targets.map(entry=>`${state.combatants.find(fighter=>fighter.id===entry.id)?.name||entry.id}${entry.friendly?' (friendly fire)':''}`);
    return {action:displayAction(actor,sourceAction),target,minDamage,maxDamage,hitChance:accuracyFor(actor,anchor,sourceAction,state),
      interactionLabel:`Enemy ${plan.band} band · one placement check. Affected fighters: ${occupants.join(', ')}.`,tagVolleyPlan:plan};
  }
  if(isBandMovementAction(sourceAction)){
    const plan=bodyFlickerPlan(state,actor,sourceAction,targetId);
    if(!plan)return null;
    const prepared={...sourceAction,cost:Number(sourceAction.cost||0)+plan.extraCost};
    if(disabledReason(actor,prepared,state))return null;
    const timing=plan.recovery?` · +${plan.recovery} distortion recovery`:'';
    const supportLabel=sourceAction.id==='lightning-step'
      ? `Shift to ${plan.to} · 0 ordinary recovery${plan.recovery?` + ${plan.recovery} distortion recovery`:''} · ${plan.strain.tier} strain risk (${plan.strain.chance}%)`
      : sourceAction.id==='burst-step'
      ? `Shift to ${plan.to} · ${plan.recovery ? `+${plan.recovery}` : '0'} formation and distortion recovery`
      : sourceAction.targetType==='ally'
      ? `Carry ${target.name} to ${plan.to} · load ${plan.load}${timing}`
      : `Shift to ${plan.to} · +${plan.evasion} Evasion${plan.opening?` · next direct attack +${plan.opening} aim`:` · next gauge +${Math.round(plan.initiative*100)}%`}${timing}`;
    return {action:displayAction(actor,prepared),target:target||actor,minDamage:0,maxDamage:0,hitChance:100,bodyFlicker:plan,
      supportLabel,interactionLabel:'Spends the main action; normal movement restrictions and boundary hazards apply.'};
  }
  if(sourceAction?.effect==='static-field'){
    const plan=staticFieldPlan(state,actor,sourceAction);
    if(!plan||disabledReason(actor,sourceAction,state))return null;
    const exposed=plan.targets.map(member=>`${member.name}${member.side===actor.side?' (ally)':''}${lightningConductive(state,member,plan.band)?' (conductive)':''}`);
    return {action:displayAction(actor,sourceAction),target:actor,minDamage:0,maxDamage:0,hitChance:100,staticField:plan,
      supportLabel:`${plan.band} band · two nominal caster turns · both sides exposed`,
      interactionLabel:`Visible grounded occupants: ${exposed.join(', ')||'none'}. Entry and turn start can trigger one pulse per recipient turn.`};
  }
  if(sourceAction?.cinderUtility)return cinderReason(state,actor,sourceAction,sourceAction.targetType==='enemy'?target:null)?null:{action:displayAction(actor,sourceAction),target:target||actor,minDamage:0,maxDamage:0,hitChance:100,supportLabel:sourceAction.description};
  if(sourceAction?.effect==='ready-sword')return disabledReason(actor,sourceAction,state)?null:{action:displayAction(actor,sourceAction),target:actor,minDamage:0,maxDamage:0,hitChance:100,supportLabel:sourceAction.description};
  if(sourceAction?.effect==='counterstep-ready')return disabledReason(actor,sourceAction,state)?null:{action:displayAction(actor,sourceAction),target:actor,minDamage:0,maxDamage:0,hitChance:100,supportLabel:sourceAction.description};
  if(sourceAction?.disarming&&!removableWeapon(target))return null;
  if(sourceAction?.chainTargets){const ids=sourceAction.committedTargetIds||bandChoices(state,actor,sourceAction,targetId);const scale=chainScales(state,sourceAction,ids)[targetId]??1;sourceAction={...sourceAction,damageScale:Number(sourceAction.damageScale??1)*scale};}
  if(sourceAction?.sharedTargetBudget&&!sourceAction.sharedBudgetCommitted){const n=(sourceAction.committedTargetIds||bandChoices(state,actor,sourceAction,targetId)).length||1;sourceAction={...sourceAction,basePower:sourceAction.basePower/n,powerPerHit:sourceAction.powerPerHit/n};}
  if(sourceAction?.sharedTaijutsuBudget){
    const count=(sourceAction.committedTargetIds||bandChoices(state,actor,sourceAction,targetId)).length||1;
    sourceAction={...sourceAction,damageScale:Number(sourceAction.damageScale??1)/count};
  }
  if(sourceAction?.phoenixVolley)sourceAction=phoenixVolleyForTarget(sourceAction,targetId,
    sourceAction.committedTargetIds||bandChoices(state,actor,sourceAction,targetId));
  if(sourceAction?.targetType==='self')target=actor;
  if(sourceAction?.effect==='canonical-clinch-break'){
    if(disabledReason(actor,sourceAction,state))return null;
    return {action:displayAction(actor,sourceAction),target:actor,minDamage:0,maxDamage:0,hitChance:100,supportLabel:canonicalTaijutsuPreview(state,actor,actor,sourceAction)};
  }
  if(sourceAction?.effect==='renga-snare'){const p=snarePlan(state,actor,target,sourceAction);return p?{action:displayAction(actor,sourceAction),target:p.target,minDamage:0,maxDamage:0,hitChance:p.blocked?0:p.chance,supportLabel:sourceAction.description}:null;}
  if(sourceAction?.effect==='moro-pursuit')return pursuitPlan(state,actor)?{action:displayAction(actor,sourceAction),target:actor,minDamage:0,maxDamage:0,hitChance:100,supportLabel:sourceAction.description}:null;
  if(sourceAction?.effect==='frog-transport')return frogPlan(state,actor,sourceAction)?{action:displayAction(actor,sourceAction),target:actor,minDamage:0,maxDamage:0,hitChance:100,supportLabel:sourceAction.description}:null;
  if(sourceAction?.landingCrash&&!frogPlan(state,actor,sourceAction))return null;
  if(sourceAction?.effect==='oil-slick')return {action:displayAction(actor,sourceAction),target:actor,minDamage:0,maxDamage:0,hitChance:100,supportLabel:sourceAction.description};
  if(sourceAction?.effect==='smoke-withdrawal')return withdrawalPlan(state,actor,target)?{action:displayAction(actor,sourceAction),target,minDamage:0,maxDamage:0,hitChance:100,supportLabel:sourceAction.description}:null;
  if(['opening-call','route-callout'].includes(sourceAction?.effect))return (sourceAction.effect==='opening-call'?relayTargetValid(actor,target):supportTargetValid(actor,target,sourceAction,state))?{action:displayAction(actor,sourceAction),target,minDamage:0,maxDamage:0,hitChance:100,supportLabel:sourceAction.description}:null;
  if(sourceAction?.effect?.startsWith('elite-'))return disabledReason(actor,sourceAction,state)?null:{action:displayAction(actor,sourceAction),target:actor,minDamage:0,maxDamage:0,hitChance:100,supportLabel:sourceAction.description};
  if(sourceAction?.effect==='sealing-array')return {action:displayAction(actor,sourceAction),target:actor,minDamage:0,maxDamage:0,hitChance:100,supportLabel:`Whole active squad: ${Math.round(30*suppressedOutput(actor))} Barrier each · 2 recipient turns · once per encounter`};
  if(sourceAction?.effect==='sealing-lockdown')return {action:displayAction(actor,sourceAction),target:actor,minDamage:0,maxDamage:0,hitChance:70,supportLabel:`Enemy ${lockdownBand(actor)}: independent Seal Control/Restraint contest per occupant; Bind on success, Slow I on resistance · 1 turn · once per encounter`};
  if(sourceAction?.effect==='sealing-lock')return chakraLockTarget(actor,target)?{action:displayAction(actor,sourceAction),target,minDamage:0,maxDamage:0,hitChance:capstoneChance(actor,target),supportLabel:sourceAction.description}:null;
  if(sourceAction?.effect==='sealing-dampening'){const c=dampeningChoice(actor);return {action:displayAction(actor,sourceAction),target:actor,minDamage:0,maxDamage:0,hitChance:100,supportLabel:`${c.element} HP damage −35% in allied ${c.band};2 caster turns.`};}
  if(sourceAction?.effect==='seal-break'){const c=selectedSealBreak(state,actor,target,sourceAction);return c?{action:displayAction(actor,sourceAction),target,minDamage:0,maxDamage:0,hitChance:sealBreakChance(actor,c),supportLabel:`Attempt to remove ${c.label}; one effect only.`}:null;}
  if(sourceAction?.effect==='sealing-reserve')return reserveReleaseReason(actor)?null:{action:displayAction(actor,sourceAction),target:actor,minDamage:0,maxDamage:0,hitChance:100,supportLabel:`Release ${actor.chakraReserve.amount} stored Chakra; restore usable maximum to ${actor.chakraReserve.baseMax}. Once this mission.`};
  if(['cinder-mine','fire-wall','tool-smoke','tool-caltrops','tool-trapline','tool-kill-zone'].includes(sourceAction?.effect))return {action:displayAction(actor,sourceAction),target:actor,minDamage:0,maxDamage:0,hitChance:100,supportLabel:sourceAction.description};
  if(sourceAction?.effect==='quick-swap')return {action:displayAction(actor,sourceAction),target:actor,minDamage:0,maxDamage:0,hitChance:100,supportLabel:sourceAction.description};
  if(sourceAction?.effect==='tool-flash')return relayTargetValid(actor,target)?{action:displayAction(actor,sourceAction),target,minDamage:0,maxDamage:0,hitChance:flashChance(actor,target),supportLabel:sourceAction.description}:null;
  if(sourceAction?.effect==='sealing-status')return relayTargetValid(actor,target)?{action:displayAction(actor,sourceAction),target,minDamage:0,maxDamage:0,hitChance:target.controlImmune||sourceAction.sealCondition==='sealing-bind'&&target.bindImmune?0:accuracyFor(actor,target,sourceAction,state),supportLabel:sourceAction.description}:null;
  if(['sealing-barrier','sealing-fortify','sealing-anchor'].includes(sourceAction?.effect))return supportTargetValid(actor,target,sourceAction,state)?{action:displayAction(actor,sourceAction),target,minDamage:0,maxDamage:0,hitChance:100,supportLabel:sourceAction.effect==='sealing-barrier'?`${Math.round(sourceAction.barrierValue*suppressedOutput(actor))} Barrier · ${sourceAction.barrierTurns} recipient turn(s)`:sourceAction.description}:null;
  if(sourceAction?.effect==='tactical-advance')return {action:displayAction(actor,sourceAction),target:actor,minDamage:0,maxDamage:0,hitChance:100,supportLabel:sourceAction.description};
  if(sourceAction?.groupConcealment){
    const plan=squadVeilPlan(state,actor,sourceAction);
    return plan?{action:displayAction(actor,sourceAction),target:actor,minDamage:0,maxDamage:0,hitChance:100,
      supportLabel:`+${plan.power} signature concealment for ${plan.recipients.map(member=>member.name).join(', ')} · two turns`,
      interactionLabel:'Each covered ally contests observation separately. Revealed allies cannot join.'}:null;
  }
  if(sourceAction?.signatureSuppression)return {action:displayAction(actor,sourceAction),target:actor,minDamage:0,maxDamage:0,hitChance:100,supportLabel:`+${signatureSuppressionPower(actor)} signature concealment · 2 Chakra upkeep per own turn`,interactionLabel:sourceAction.description};
  if(sourceAction?.effect?.startsWith('stealth-'))return stealthTargetValid(state,actor,sourceAction,target)?{action:displayAction(actor,sourceAction),target:target||actor,minDamage:0,maxDamage:0,hitChance:100,supportLabel:sourceAction.description}:null;
  if(['advanced-relay','predicted-counter'].includes(sourceAction?.effect))return (sourceAction.effect==='advanced-relay'?relayTargetValid(actor,target):supportTargetValid(actor,target,sourceAction,state)&&predictionRecipient(target))?{action:displayAction(actor,sourceAction),target,minDamage:0,maxDamage:0,hitChance:100,supportLabel:sourceAction.description}:null;
  if(sourceAction?.effect?.startsWith('relay-'))return relayTargetValid(actor,target)?{action:displayAction(actor,sourceAction),target,minDamage:0,maxDamage:0,hitChance:100,supportLabel:sourceAction.description}:null;
  if(sourceAction?.canonicalChakraPulse)return {action:displayAction(actor,sourceAction),target:actor,minDamage:0,maxDamage:0,hitChance:100,supportLabel:`Scan ${canonicalPulseRadius(actor,state)} · briefly exposes your Chakra signature`};
  if(sourceAction?.effect?.startsWith('sensory-'))return sourceAction.targetType==='self'||sensoryTargetValid(actor,target)?{action:displayAction(actor,sourceAction),target:target||actor,minDamage:0,maxDamage:0,hitChance:100,supportLabel:sourceAction.description}:null;
  if(sourceAction?.effect?.startsWith('puppet-')&&puppetReason(state,actor,sourceAction))return null;
  if(sourceAction?.effect?.startsWith('puppet-')&&sourceAction.targetType==='self')return {action:displayAction(actor,sourceAction),target:actor,minDamage:0,maxDamage:0,hitChance:100,supportLabel:sourceAction.description};
  if(target?.kind==='puppet'&&sourceAction?.category==='Genjutsu')return null;
  if (!actor || !target || !sourceAction || (target.hp <= 0 && !['summon-purify','sanctuary-cocoon','medical-stabilize','medical-extraction','chakra-tether'].includes(sourceAction.effect))) return null;
  if(sourceAction.targetType==='enemy'&&!sourceAction.area&&!sensoryVisibleTo(actor,target))return null;
  if(!frontmostBandEligible(state,sourceAction,target))return null;
  if(sourceAction.effect?.startsWith('toxin-'))return toxinTargetValid(actor,target,sourceAction)?{action:displayAction(actor,sourceAction),target,minDamage:0,maxDamage:0,hitChance:100,supportLabel:sourceAction.description}:null;
  if(sourceAction.effect==='chakra-thread'){const plan=threadPlan(state,actor,sourceAction);return plan?{action:displayAction(actor,sourceAction),target:actor,minDamage:0,maxDamage:0,hitChance:100,supportLabel:`${plan.label} · up to ${plan.precision.supportedWeight.toFixed(1)} kg / ${plan.precision.range.toFixed(1)} m`}:null;}
  if(sourceAction.effect==='chakra-tether'){const plan=tetherPlan(state,actor,target,sourceAction);return plan?{action:displayAction(actor,sourceAction),target,minDamage:0,maxDamage:0,hitChance:100,supportLabel:`Pull ${plan.from} → ${plan.to}; no healing or extra action; boundary hazards apply`}:null;}
  if(sourceAction.effect==='gust-step'){const plan=gustStepPlan(state,actor,sourceAction);return plan?{action:displayAction(actor,sourceAction),target:actor,minDamage:0,maxDamage:0,hitChance:100,supportLabel:`Shift to ${plan.to} · 0 ordinary recovery${plan.recovery?` + ${plan.recovery} distortion recovery`:''}`,interactionLabel:'Spends the main action. Movement limits, restrictions and boundary hazards apply.'}:null;}
  if(sourceAction.effect==='sanctuary-cocoon')return cocoonEligible(actor,target)?{action:displayAction(actor,sourceAction),target,minDamage:0,maxDamage:0,hitChance:100,supportLabel:sourceAction.description}:null;
  if(sourceAction.effect==='sanctuary-ward')return {action:displayAction(actor,sourceAction),target:actor,minDamage:0,maxDamage:0,hitChance:100,supportLabel:`Shared Barrier36 · ${sanctuaryBand(actor)} · 2 Kanna turns`};
  if(sourceAction.effect==='band-wall')return {action:displayAction(actor,sourceAction),target:actor,minDamage:0,maxDamage:0,hitChance:100,supportLabel:`${wallIntegrityFor(actor,sourceAction)} shared integrity · ${wallBand(actor,sourceAction)} band · ${displayAction(actor,sourceAction).cost} Chakra`};
  if(['puppet-shelter','puppet-fortress','chakra-guard','chakra-barrier','wind-screen','wind-deflection','fan-screen'].includes(sourceAction.effect))return supportTargetValid(actor,target,sourceAction,state)?{action:displayAction(actor,sourceAction),target,minDamage:0,maxDamage:0,hitChance:100,supportLabel:sourceAction.effect?.startsWith('puppet-')?sourceAction.description:sourceAction.effect==='fan-screen'?'Fixed defended band: hostile physical projectiles −15 Accuracy · 2 subsequent own turns':sourceAction.effect==='wind-screen'?'Weapon-projectile aim −15 before caps · 2 target turns':sourceAction.effect==='wind-deflection'?'Prepare one projectile reaction · 2 target turns':sourceAction.effect==='chakra-guard'?`Next direct hit: absorb up to ${chakraGuardValue(actor)}; expires at next own turn`:`${Math.round(sourceAction.barrierValue*suppressedOutput(actor))} Barrier · 2 recipient turns · does not stack`}:null;
  if(isAdvancedGenjutsu(sourceAction)){
    if(!genjutsuTargetEligible(actor,target))return null;
    const preparation=sourceAction.id==='shattered-focus'?focusPreparation(state,target):null;
    const hitChance=preparation?focusInterruptChance(actor,target,preparation,exposurePenalty(target,sourceAction)):
      sourceAction.id==='false-footing'&&(target.airborne||target.grounded===false)?0:debuffChance(actor,target,sourceAction);
    return {action:displayAction(actor,sourceAction),target,minDamage:0,maxDamage:0,hitChance,
      supportLabel:preparation?'Strong interruption · one contest':'No damage · one Genjutsu contest',interactionLabel:sourceAction.description};
  }
  if(sourceAction.effect==='medical-extraction'&&!medicalExtractionPlan(actor,target,state))return null;
  if(sourceAction.clinicalTreatment){
    const treatment=clinicalTreatmentPlan(actor,target,sourceAction);if(!treatment)return null;
    return {action:displayAction(actor,sourceAction),target,minDamage:0,maxDamage:0,hitChance:100,
      ...(treatment.healing!=null?{healing:treatment.healing}:{}),supportLabel:treatment.label,interactionLabel:treatment.detail};
  }
  if(sourceAction.effect?.startsWith('medical-'))return supportTargetValid(actor,target,sourceAction,state)?{action:displayAction(actor,sourceAction),target,minDamage:0,maxDamage:0,hitChance:100,supportLabel:sourceAction.description}:null;
  if(elementalTargetReason(target,sourceAction)||isBandAttack(sourceAction)&&!bandTargetEligible(actor,sourceAction,target))return null;
  if(isSummonSupport(sourceAction))return supportPlan(actor,target,sourceAction,state)?{action:displayAction(actor,sourceAction),target,minDamage:0,maxDamage:0,hitChance:100,supportLabel:supportSummary(actor,target,sourceAction),interactionLabel:sourceAction.description}:null;
  if(sourceAction.effect==='storage-draw')return {action:displayAction(actor,sourceAction),target:actor,minDamage:0,maxDamage:0,hitChance:100,supportLabel:'Draw and equip your selected prepacked weapon · main action · no ammunition refill'};
  if(sourceAction.effect==='formation-shift-ally')return supportTargetValid(actor,target,sourceAction,state)?{action:displayAction(actor,sourceAction),target,minDamage:0,maxDamage:0,hitChance:100,supportLabel:`Shift 1 band toward ${sourceAction.shiftDirection} · no recovery`,interactionLabel:'Willing ally movement; normal movement blocks still apply.'}:null;
  if(sourceAction.effect==='cleanse-one')return supportTargetValid(actor,target,sourceAction,state)?{action:displayAction(actor,sourceAction),target,minDamage:0,maxDamage:0,hitChance:100,supportLabel:`Remove ${sourceAction.cure}`,interactionLabel:'Same-band Slug cleanse; does not heal.'}:null;
  if(sourceAction.effect==='mark-prey')return target.side!==actor.side?{action:displayAction(actor,sourceAction),target,minDamage:0,maxDamage:0,hitChance:100,supportLabel:'Mark Prey · 2 target turns',interactionLabel:'Tracking tag only: no damage bonus, screening bypass, or extra hidden information.'}:null;
  if(['clearing-gust','quiet-footfall','call-opening'].includes(sourceAction.effect))return supportTargetValid(actor,target,sourceAction,state)?{action:displayAction(actor,sourceAction),target,minDamage:0,maxDamage:0,hitChance:100,supportLabel:({'clearing-gust':'Smoke / dust','quiet-footfall':'Observer aim −10','call-opening':'Ally accuracy +10'})[sourceAction.effect],interactionLabel:({'clearing-gust':'Smoke/dust only. No illusion or injury cure.','quiet-footfall':'One observer, 2 turns. Your attacks break it; area attacks bypass.','call-opening':'After your Analyze. Other ally, 2 target turns. No stacking; misses spend.'})[sourceAction.effect]}:null;
  if(sourceAction.id==='covering-retreat')return supportTargetValid(actor,target,sourceAction,state)?{action:displayAction(actor,sourceAction),target,minDamage:0,maxDamage:0,hitChance:100,supportLabel:'Contact damage −15%',interactionLabel:physicalInteraction(actor,target,sourceAction)}:null;
  if(['anchored-step','low-berm'].includes(sourceAction.id))return supportTargetValid(actor,target,sourceAction,state)?{action:displayAction(actor,sourceAction),target,minDamage:0,maxDamage:0,hitChance:100,supportLabel:sourceAction.id==='anchored-step'?'Balance + Slow ward':'Next projectile: −15%',interactionLabel:hitCount(sourceAction)>1?`${hitCount(sourceAction)} strikes; damage preview totals all hits landing. Accuracy is checked per strike; Clone/Substitution can cancel the sequence.`:elementalInteraction(target,sourceAction)}:null;
  if(['prepared-draw','rallying-signal'].includes(sourceAction.id))return supportTargetValid(actor,target,sourceAction,state)?{action:displayAction(actor,sourceAction),target,minDamage:0,maxDamage:0,hitChance:100,supportLabel:sourceAction.id==='prepared-draw'?'Next sword: +10 accuracy':'Clear Off-Balance',interactionLabel:physicalInteraction(actor,target,sourceAction)}:null;
  if(sourceAction.id==='firm-grip')return supportTargetValid(actor,target,sourceAction,state)?{action:displayAction(actor,sourceAction),target,minDamage:0,maxDamage:0,hitChance:100,supportLabel:'Physical damage +10%',interactionLabel:hitCount(sourceAction)>1?`${hitCount(sourceAction)} strikes; damage preview totals all hits landing. Accuracy is checked per strike; Clone/Substitution can cancel the sequence.`:elementalInteraction(target,sourceAction)}:null;
  if(sourceAction.id==='crosswind-nudge')return supportTargetValid(actor,target,sourceAction,state)?{action:displayAction(actor,sourceAction),target,minDamage:0,maxDamage:0,hitChance:100,supportLabel:'Next projectile: +10 accuracy',interactionLabel:hitCount(sourceAction)>1?`${hitCount(sourceAction)} strikes; damage preview totals all hits landing. Accuracy is checked per strike; Clone/Substitution can cancel the sequence.`:elementalInteraction(target,sourceAction)}:null;
  if(sourceAction.effect==='pivot')return supportTargetValid(actor,target,sourceAction,state)?{action:displayAction(actor,sourceAction),target:actor,minDamage:0,maxDamage:0,hitChance:100,supportLabel:'Recover footing; act again immediately',interactionLabel:'Removes physical Off-Balance and blocks its next physical application before your next turn. Damage still applies; illusions bypass Footing. No extra condition/casting tick.'}:null;
  if(sourceAction.effect==='transformation')return {action:displayAction(actor,sourceAction),target:actor,minDamage:0,maxDamage:0,hitChance:100,supportLabel:'Appearance only; no damage',interactionLabel:disguiseSummary(state,actor)};
  if(sourceAction.effect==='clone'){
    const plan=clonePlan(state,actor,sourceAction.committedClonePriority||actor.clonePriority);
    return plan?{action:displayAction(actor,sourceAction),target:actor,minDamage:0,maxDamage:0,hitChance:100,
      supportLabel:clonePlanLabel(plan),interactionLabel:'Attacker Perception can change the diversion chance. Area attacks bypass the decoy.'}:null;
  }
  if(sourceAction.effect==='substitution')return {action:displayAction(actor,sourceAction),target:actor,minDamage:0,maxDamage:0,hitChance:100,supportLabel:substitutionLabel(actor)};
  if(sourceAction.effect==='rinse')return supportTargetValid(actor,target,sourceAction,state)?{action:displayAction(actor,sourceAction),target,minDamage:0,maxDamage:0,hitChance:100,supportLabel:'Removes Burn; Wet (3 turns), next Lightning +20%'}:null;
  if(sourceAction.effect==='release'){
    if(!supportTargetValid(actor,target,sourceAction,state))return null;
    const {full,partial}=releaseChances(actor,target,sourceAction);
    return {action:displayAction(actor,sourceAction),target,minDamage:0,maxDamage:0,hitChance:full,
      chanceLabel:'Full release',supportLabel:'Contest the first detected illusion',interactionLabel:`${full}% full release · ${partial}% partial release`};
  }
  if(['buff','wake'].includes(sourceAction.effect))return supportTargetValid(actor,target,sourceAction,state)?{action:displayAction(actor,sourceAction),target,minDamage:0,maxDamage:0,hitChance:100,supportLabel:sourceAction.effect==='buff'?CONDITIONS[sourceAction.buff.id].label:'Wake from Sleep'}:null;
  if(sourceAction.effect==='cure')return target.side===actor.side&&canCure(target,sourceAction.cure)?{action:displayAction(actor,sourceAction),target,minDamage:0,maxDamage:0,hitChance:100,debuffChance:null,elementRead:null,cure:sourceAction.cure}:null;
  if(sourceAction.effect==='heal'&&sourceAction.targetType==='ally'){
    if(!supportTargetValid(actor,target,sourceAction,state))return null;
    const output=medicalHealing(actor,target,sourceAction);
    const palm=sourceAction.medicalPrecisionHeal?mysticalPalmPlan(target,output):null;
    return {action:displayAction(actor,sourceAction),target,healing:palm?palm.heal:Math.min(output,target.maxHp-target.hp),
      minDamage:0,maxDamage:0,hitChance:100,debuffChance:null,elementRead:null,
      ...(palm?{mysticalPalm:palm,interactionLabel:`Treatment limit ${palm.remaining}/${palm.limit} HP remaining. ${palm.shortensBleed?'Shortens this Bleed by one turn.':'No eligible Bleed to shorten.'} Severe or lasting injuries remain.`}:{})};
  }
  if(sourceAction.targetType!=='enemy'||target.side===actor.side)return null;
  const packet = previewEnemyPacket(state, actor, sourceAction, target, targetId);
  if (!forecast || !packet || !isChartedBattlefield(state) || sourceAction.area || target.id !== packet.target.id) return packet;
  if (!visibleForecastPosition(state, actor.side, target, chartedTilesInSight(state, actor.side))) return packet;
  return { ...packet, factors: damageForecastFactors(state, actor, sourceAction, target, packet) };
}

function previewEnemyPacket(state, actor, sourceAction, target, targetId) {
  if(sourceAction.ricochet&&!ricochetPath(state,actor,target))return null;
  const intendedTarget=target;const previewActors=structuredClone(state.combatants);const routing=routeSummonPacket(previewActors,actor,previewActors.find(a=>a.id===target.id),sourceAction);target=disguiseRedirect(previewActors,actor,routing.target,sourceAction);
  if(sourceAction.id==='ricochet-throw'&&!ricochetPath(state,actor,target))return null;
  if(sourceAction.projectileCopies)sourceAction={...sourceAction,previewOriginal:target.id===(sourceAction.originalTargetId||sourceAction.committedTargetIds?.[0]||bandChoices(state,actor,sourceAction,targetId)[0])};
  const action = displayAction(actor, sourceAction);
  if (sourceAction.element === 'Fire' && reedIsletShallows(state, target)) {
    const read = 'Standing water extinguishes Fire. No damage or Burn.';
    return {action,target,minDamage:0,maxDamage:0,hitChance:0,debuffChance:null,element:'Fire',supportLabel:read,interactionLabel:read};
  }
  const taijutsuPreview=sourceAction.canonicalTaijutsu?canonicalTaijutsuPreview(state,actor,target,sourceAction,formationPlanForAction(state,actor,sourceAction,intendedTarget)):null;
  const redirected = routing.target.id !== intendedTarget.id;
  let [minDamage, maxDamage] = hitCount(sourceAction) > 1
    ? multiHitPreview(actor, target, sourceAction, routing.markedGuard, state, redirected, routing.sharedPackGuard)
    : previewDamageRange(state, actor, target, sourceAction).map(amount => {
      const actors = structuredClone(previewActors);
      const recipient = actors.find(unit => unit.id === target.id);
      const afterBarrier = absorbSummonBarrier(recipient, amount, [], { ...state, combatants: actors }, sourceAction);
      const dampened = Math.round(afterBarrier * dampeningFactor(state, target, sourceAction));
      const damage = painSuppressionDamage(recipient, Math.round(dampened * (target.id === routing.target.id && routing.markedGuard || 1)));
      return shelterDamage(actors, recipient, sourceAction, damage, [], redirected);
    });
  if(hitCount(sourceAction)===1){const bonus=windAmplification(actor,sourceAction);minDamage=Math.round(Math.round(minDamage*(1+bonus))*(1+oilBonus(state,target,sourceAction)));maxDamage=Math.round(Math.round(maxDamage*(1+bonus))*(1+oilBonus(state,target,sourceAction)));}
  if(linkedOpeningApplies(actor,target,sourceAction)){minDamage=Math.round(minDamage*1.15);maxDamage=Math.round(maxDamage*1.15);}
  if(commandedStrikeApplies(actor,sourceAction)){minDamage=Math.round(minDamage*1.1);maxDamage=Math.round(maxDamage*1.1);}
  if(sourceAction.crushingCoil&&isBound(target)){minDamage=Math.round(minDamage*1.25);maxDamage=Math.round(maxDamage*1.25);}
  if(sourceAction.iaido&&hasCondition(target,'bleed')){minDamage=Math.round(minDamage*1.15);maxDamage=Math.round(maxDamage*1.15);}
  if(sourceAction.randomAttempts)minDamage=multiHitPreview(actor,target,{...sourceAction,hitCount:1},routing.markedGuard,state,routing.target.id!==intendedTarget.id,routing.sharedPackGuard)[0];
  if(sharedComponentPacket(sourceAction))[minDamage,maxDamage]=componentPacketPreview({...state,combatants:previewActors},actor,target,sourceAction,routing,routing.target.id!==intendedTarget.id);
  const sparkConductive=sourceAction.sparkPrecision&&lightningConductive(state,target);
  const chance = sourceAction.sparkPrecision?lightningNumbChance(lightningPrecision(actor),target,sparkConductive,sourceAction.debuff.baseChance):sourceAction.puppetBind?puppetBindChance(actor,target):sourceAction.chanceDelay?debuffChance(actor,target,{...sourceAction,debuff:{baseChance:sourceAction.chanceDelay.baseChance}}):sourceAction.id==='herbal-irritant'&&target.guarding||sourceAction.element==='Fire'&&hasCondition(target,'wet')&&sourceAction.debuff?0:debuffChance(actor, target, sourceAction);
  const sparkInterrupt=sourceAction.sparkPrecision&&interruptibleCast(target)?
    castReadInterruptChance(castRiderInterruptChance(target,lightningPrecision(actor),sourceAction.riderInterruptPower),actor,target):null;
  const anatomy=sourceAction.medicalPrecisionStrike?anatomicalAccess(actor,target,{
    guarded:target.guarding,mitigation:defenseReduction(target,sourceAction),perception:illusionStat(actor,'Perception')
  }):null;
  return {
    action,
    target,
    minDamage:deflectionEligible(target,sourceAction)?0:kunaiDeflectionEligible(target,sourceAction)?Math.floor(minDamage*.5):minDamage,
    maxDamage,
    hitChance: accuracyFor(actor, target, sourceAction,state),
    criticalChance:criticalProfile(sourceAction,openingProfile(actor,target,sourceAction).criticalBonus).chance,
    criticalMultiplier:criticalProfile(sourceAction).multiplier,
    supportLabel:['heavy-sleeves','swaying-floor'].includes(sourceAction.id)?'No damage':sourceAction.id==='soot-wisp'?'0 damage':sourceAction.id==='herbal-irritant'?(target.guarding?'Guard blocks powder; no damage':'Accuracy Down; no damage'):isBeginnerIllusion(sourceAction)?'No damage':null,
    debuffChance: chance,
    ...(sourceAction.wireBind?{supportLabel:`After landing: ${Math.round(wireRestraintChance(wireRestraintQuality(actor),target))}% Bind for one target turn.`}:{}),
    ...(sourceAction.finesseDisruption?{supportLabel:`After landing: ${senbonDisruptionChance(actor,sourceAction,target)}% ${senbonChoices(actor,sourceAction)[0]==='leg'?'Slow −20%':'Damage Down −10%'} for two target turns.`}:{}),
    ...(sourceAction.id==='ricochet-throw'?{supportLabel:`Bank surface ${ricochetPath(state,actor,target).surfaceId} · bypasses ordinary simple cover.`}:{}),
    ...(sourceAction.phoenixVolley?{supportLabel:`${hitCount(sourceAction)} of 3 embers at this target · separate hit checks`}:{}),
    debuffLabel:sourceAction.puppetBind?`${Math.round(chance)}% physical Bind after positive HP damage · movement only · 1 target turn`:sourceAction.chanceDelay?`${chance}% Delay ${sourceAction.chanceDelay.points} · positive HP hit`: ({'false-sound':'Aim −15 · 2 turns','distracting-image':'Off-Balance · 1 turn','minor-veil':'Veil −20 · next'})[sourceAction.id]|| (sourceAction.id==='dust-marker'?(chance?'Projectile +10':'Wet blocks mark'):sourceAction.id==='paper-skitter'?`Aim −15 · ${chance}%`:sourceAction.id==='bitterleaf-flick'?`Poison · ${chance}%`:sourceAction.id==='swaying-floor'?`Off-Balance · ${chance}%`:sourceAction.id==='static-touch'?`Paralysis · ${chance}%`:['low-feint','kunai-feint'].includes(sourceAction.id)?`Defense −15% · ${chance}%`:sourceAction.id==='heavy-sleeves'?`Attack −15% · ${chance}%`:sourceAction.id==='double-needle'?`${chance}% Slow`:['soot-wisp','spark-flinch'].includes(sourceAction.id)?`Aim −15 · ${chance}%`:sourceAction.element==='Fire'&&hasCondition(target,'wet')&&sourceAction.debuff?.label==='Burn'?'Burn blocked by Wet':sourceAction.id==='kindling-touch'?`Burn (${chance}% chance)`:sourceAction.id==='ankle-wash'?`Wet · ${chance}% Slow`:sourceAction.id==='wrist-tap'?`Physical attack −15% (${chance}% chance)`:chance != null ? `${sourceAction.debuff.label}${CONDITIONS[statusId(sourceAction.debuff.label)]?` (${sourceAction.debuff.options?.turns||CONDITIONS[statusId(sourceAction.debuff.label)].turns} target turns)`:''}` : null),
    defenseLabel:`Damage range excludes critical hits; ${criticalProfile(sourceAction,openingProfile(actor,target,sourceAction).criticalBonus).chance}% critical chance, ×${criticalProfile(sourceAction).multiplier}. `+(kunaiDeflectionEligible(target,sourceAction)?`Deflecting Kunai: ${kunaiDeflectionChance(actor,target,sourceAction)}% chance to halve one light physical packet. `:'')+(target.puppetShelter?'Shelter Frame: next landed single-target attack redirects half post-defense damage to puppet. ':'')+(deflectionEligible(target,sourceAction)?`Deflection Current: ${deflectionChance(actor,target,sourceAction)}% contest after hit; strong success disperses, partial halves damage. Conservative damage range; maximum assumes failure. `:'')+(target.id!==intendedTarget.id?`This attack is redirected to ${target.name}. `:'')+academyDefenseSummary(target)+(sourceAction.inescapable?' · Inescapable: Substitution cannot cancel this attack.':''),
    interactionLabel:sourceAction.effect==='tag-kunai'?sourceAction.description+' Affected: '+(tagBlastPlan(state,actor,sourceAction,target.id)?.targets||[]).map(x=>(state.combatants.find(a=>a.id===x.id)?.name||x.id)+(x.friendly?' (FRIENDLY FIRE)':'')+' Power'+x.power).join(', '):sourceAction.canonicalProjectile?sourceAction.description:sourceAction.pullChance||sourceAction.id==='gale-front'?windMoveRead(state,actor,target,sourceAction):hitCount(sourceAction)>1?`${hitCount(sourceAction)} strikes; damage preview totals all hits landing. Accuracy is checked per strike; Clone/Substitution can cancel the sequence.`:elementalInteraction(target,sourceAction)||taijutsuDefenseRead(actor,target,sourceAction)||physicalInteraction(actor,target,sourceAction)|| (sourceAction.id==='herbal-irritant'?'One prepared pouch spent, including misses. Guard blocks exposure and is spent; Clear Sight cures physical Accuracy Down.':isBeginnerIllusion(sourceAction)?illusionRead(target,sourceAction,chance):sourceAction.element==='Water'?(sourceAction.wetOnPositiveDamage?`Positive HP damage applies Wet for ${sourceAction.wetTurns} target turns and extinguishes Burn.`:'Applies Wet and extinguishes Burn on a hit.'):hasCondition(target,'wet')&&sourceAction.element==='Lightning'?'Wet: +20% damage, then consumed (explicit barriers take precedence).':hasCondition(target,'wet')&&sourceAction.element==='Fire'?'Wet: −20% damage, dries the target, prevents Burn on this hit.':null),
    ...(waterHitRead(state,target,sourceAction)?{interactionLabel:waterHitRead(state,target,sourceAction)}:{}),
    element: sourceAction.element || null,
    ...(sourceAction.chakraShockwave?{shockwaveDestination:sealingAnchorReady(target)?null:pushDestination(state,target),shockwaveChance:shockwaveKnockbackChance(actor,target,sourceAction),
      interactionLabel:`Automatic hits against ${bandChoices(state,actor,sourceAction).map(id=>state.combatants.find(member=>member.id===id).name).join(', ')}. Displacement may trigger boundary hazards.`}:{}),
    ...(taijutsuPreview?{interactionLabel:taijutsuPreview}:{}),
    ...(sourceAction.sparkPrecision?{debuffLabel:'Numb · Slow I for two target turns and Delay 5',
      interactionLabel:`After positive HP damage. ${sparkConductive?'Conductive target: Numb contest +12 points. ':''}${isWetForLightning(target)?'Wet boosts Lightning damage and is consumed. ':''}${sparkInterrupt==null?'Light Interrupt against an active cast.':`${sparkInterrupt}% Light Interrupt against the current cast.`}`}:{}),
    ...(anatomy?{anatomicalAccess:anatomy,interactionLabel:anatomy.chance?`Only after a damaging hit with a margin of at least ${SCALPEL_MARGIN}: ${anatomy.chance}% contest for ${anatomy.type==='technique'?'Chakra-technique aim −10':'gauge speed −20%'} for one target turn.${anatomy.reason?` ${anatomy.reason}`:''}`:anatomy.reason}:{}),
    elementRead: elementPreviewLabel(state, target, sourceAction),
    affinitySynergy: hasConfirmedAffinitySynergy(actor, sourceAction)
  };
}

const areaHit = chance => Math.max(0, Math.min(99, chance));

function damageForecastFactors(state, actor, action, target, packet) {
  const factors = [];
  const compareDamage = (id, label, alternate) => {
    const alternateState = { ...state, combatants: state.combatants.map(unit => unit.id === target.id ? alternate : unit) };
    const without = previewEnemyPacket(alternateState, actor, action, alternate, target.id);
    if (!without || without.target.id !== target.id) return;
    const lower = packet.minDamage <= without.minDamage && packet.maxDamage <= without.maxDamage;
    const higher = packet.minDamage >= without.minDamage && packet.maxDamage >= without.maxDamage;
    if (lower === higher) return;
    factors.push({
      id, label, metric: 'damage', direction: lower ? 'lower' : 'higher',
      without: [without.minDamage, without.maxDamage]
    });
  };
  const withoutCondition = id => {
    const conditions = { ...target.conditions };
    delete conditions[id];
    return { ...target, conditions };
  };
  if (target.guarding) compareDamage('guard', 'Guard', { ...target, guarding: false });
  for (const [id, label] of [
    ['barrier', 'Barrier'], ['chakra-guard', 'Chakra Guard'], ['defense-up', 'Defense Up'],
    ['defense-down', 'Defense Down'], ['wet', 'Wet']
  ]) {
    if (hasCondition(target, id) && conditionDisclosed(target.conditions[id])) compareDamage(id, label, withoutCondition(id));
  }
  if (action.element && target.elementBarrier && conditionDisclosed(target.elementBarrier)) {
    compareDamage('element-barrier', 'Elemental matchup', { ...target, elementBarrier: null });
  }
  return factors;
}

function visibleForecastPosition(state, side, target, sight) {
  const position = chartedPosition(state, target.id);
  return position && sight.has(chartedTileKey(position)) &&
    !target.hidden && !(Number(target.conditions?.hidden?.remaining) > 0) &&
    chartedVisible(state, side, target) ? position : null;
}

// Public forecast only. Use the area resolver's recipient list and the same
// damage and accuracy estimates as direct attacks, without rolling or spending.
export function forecastChartedAreaTargets(state, actor, action, center, plan) {
  if (!plan?.legal || !action?.chartedArea) return [];
  const sight = chartedTilesInSight(state, actor.side);
  const visiblePosition = target => visibleForecastPosition(state, actor.side, target, sight);
  const visible = chartedAreaRecipients(state, actor, plan.tiles, action, center).flatMap(target => {
    const position = visiblePosition(target);
    if (!position || elementalTargetReason(target, action)) return [];
    const packet = previewEnemyPacket(state, actor, action, target, target.id);
    return packet && visiblePosition(packet.target) ? [{ target, position, packet }] : [];
  });
  const reference = visible.find(({position}) => chartedTileKey(position) === chartedTileKey(center)) || visible[0];
  return visible.map(({ target, position, packet }) => {
    const hitChance = areaHit(packet.hitChance);
    const factors = packet.target.id === target.id ? damageForecastFactors(state, actor, action, target, packet) : [];
    // Compare Agility with the visible reference enemy's, holding other factors
    // fixed. This neither reveals raw stats nor attributes every hit-rate gap to Agility.
    if (reference && target.id !== reference.target.id && packet.target.id === target.id &&
        reference.packet.target.id === reference.target.id && ['ninjutsu','taijutsu','weapon'].includes(action.formula) &&
        Number.isFinite(reference.target.stats?.Agility) && Number.isFinite(target.stats?.Agility) &&
        target.stats.Agility !== reference.target.stats.Agility) {
      const alternate = { ...target, stats: { ...target.stats, Agility: reference.target.stats.Agility } };
      const delta = hitChance - areaHit(accuracyFor(actor, alternate, action, state));
      if (delta) factors.push({ id: 'agility', label: 'Agility', metric: 'hit', delta, reference: chartedTileLabel(reference.position) });
    }
    return {
      id: target.id, name: target.name, tile: chartedTileLabel(position),
      minDamage: packet.minDamage, maxDamage: packet.maxDamage, hitChance, factors
    };
  });
}

function chooseTarget(state, side, preferredId = null) {
  const candidates = living(state.combatants, side);
  if (!candidates.length) return null;
  const preferred = candidates.find(c => c.id === preferredId);
  return preferred || candidates[Math.floor(Math.random() * candidates.length)];
}

export function getAvailableActions(actor,state=null) {
  const tripLine=wireTripLineCommand(actor);
  const known=actor?.actions||[];
  const prison=waterPrisonCommands(actor);
  return (prison.length?prison:[...known,...cinderCommands(state,actor),...(tripLine&&!known.some(action=>action.id===tripLine.id)?[tripLine]:[])])
  .filter(a=>a.id!=='minor-barrier-seal'||!known.some(b=>b.id==='barrier-seal'))
  .filter(action=>!canonicalTaijutsuAvailability(actor,action)).map(raw => {
    const action=wallAction(prepareWaterAction(actor,withProjectileChoice(actor,raw)),state);
    const reason = disabledReason(actor, action,state);
    return { ...displayAction(actor, action), disabled: !!reason, disabledReason: reason };
  });
}

export function getAvailableItems(state, actorId) {
  const actor = state?.combatants?.find(c => c.id === actorId);
  if (!actor || actor.side !== 'ally') return [];
  return itemRows(state.inventory).map(item => ({
    ...item,
    disabled: item.quantity <= 0||item.effect==='material'||waterPrisonActionBlocked(actor),
    disabledReason: waterPrisonActionBlocked(actor)?'Water Prison restricts this fighter’s actions.':item.effect==='material'?'Technique preparation material; not usable by itself.':item.quantity <= 0 ? 'Out of stock for this encounter.' : null
  }));
}

function itemTargetValid(actor, target, item, state) {
  if(target?.kind==='puppet'&&item?.targetType!=='enemy')return false;
  if (!actor || !target || !item || item.effect==='material' || target.hp <= 0) return false;
  if (item.targetType === 'enemy') return target.side !== actor.side && (isChartedBattlefield(state)
    ? formationPlanForAction(state, actor, { ...item, area: false, chartedRange: 4 }, target).legal
    : item.area || sensoryVisibleTo(actor,target));
  if (item.targetType === 'ally') return target.side === actor.side;
  if (item.targetType === 'self') return target.id === actor.id;
  return false;
}

export function getItemPreview(state, actorId, itemId, targetId) {
  if (!state) return null;
  const actor = state.combatants.find(c => c.id === actorId);
  let target = state.combatants.find(c => c.id === targetId);
  let item = itemById(itemId);
  const quantity = state.inventory?.[itemId] || 0;
  if (!itemTargetValid(actor, target, item, state) || quantity <= 0 || ['smoke-bomb','explosive-tag'].includes(itemId)&&state.carriedPacks&&readyOwnedCount(state,actor,itemId)<1) return null;

  const intendedTarget=target;let routing=null;if(item.effect==='damage'){const copies=structuredClone(state.combatants);routing=routeSummonPacket(copies,actor,copies.find(a=>a.id===target.id),{...item,basePower:item.amount});target=disguiseRedirect(copies,actor,routing.target,item);}
  let amount = item.amount || 0;
  let effectLabel = item.description;
  if (item.effect === 'heal') {
    amount = Math.min(poisonHealing(target,item.amount), Math.max(0, target.maxHp - target.hp));
    effectLabel = `Restore up to ${poisonHealing(target,item.amount)} HP.${hasCondition(target,'poison')?' Poison reduces healing by 25%.':''}`;
  } else if (item.effect === 'chakra') {
    amount = Math.min(item.amount, Math.max(0, target.maxChakra - target.chakra));
    effectLabel = `Restore up to ${item.amount} Chakra.`;
  } else if (item.effect === 'cleanse') {
    effectLabel = target.weakened > 0 ? `Clear ${target.weakenedLabel || 'current disruption'}.` : 'No removable disruption is currently present.';
  } else if (item.effect === 'veil') {
    effectLabel = 'Reduce the next incoming clean hit.';
  } else if (item.effect === 'damage') {
    amount=Math.max(0,Math.round(guardDamage(target,item,absorbBandWall(structuredClone(state.bandWalls||{}),target,{...item,basePower:item.amount},item.amount*damageFactor(actor,item)*Math.max(openingProfile(actor,target,item).damageMultiplier,ambushProfile(actor,target,item).damage),wallClock(state)))));
    amount=Math.max(0,amount-(hasCondition(target,'barrier')?Number(target.conditions.barrier.integrity||0):0)-(hasCondition(target,'chakra-guard')?Number(target.conditions['chakra-guard'].integrity||0):0));
    amount=Math.round(amount*dampeningFactor(state,target,item));
    if(routing?.markedGuard&&target.id===routing.target.id)amount=Math.round(amount*routing.markedGuard);
    amount=painSuppressionDamage(target,amount);
    effectLabel = `${amount} explosive damage on a real hit after prepared defense. ${academyDefenseSummary(target)}`;
  }

  if(target.id!==intendedTarget.id)effectLabel+=` Protection or disguise redirects this attack to ${target.name}.`;
  const relay=relayAccuracy(actor,target,item);
  return { actor, target, item, quantity, amount, hitChance: Math.min(100,(item.accuracy ?? 100)+Math.max(relay.bonus,ambushProfile(actor,target,item).accuracy,flickerOpening(actor,item)))-(item.effect==='damage'?Math.max(accuracyPenalty(actor,target,item),relay.penalty,smokePenalty(state,target,item),steamAccuracyPenalty(state,actor,target,item))+Math.max(tacticalEvasion(target,item),flickerEvasion(target,item,actor))+shedBonus(target,item):0), effectLabel };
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

function resolveSelfAction(nextActor, action, logs, impulse) {
  if(action.effect==='ready-sword'){nextActor.bladeState='Ready';logs.push(`${nextActor.name} readies the Sword.`);return true;}
  if(action.effect==='counterstep-ready'){
    Object.assign(nextActor,prepareCounterstep(nextActor));
    logs.push(`${nextActor.name} prepares Counterstep until their next turn.`);
    return true;
  }
  if (action.effect === 'guard') {
    nextActor.guarding = true;
    nextActor.guardSource = action.id;
    nextActor.deliberateGuard = action.id === 'guard' && !impulse;
    nextActor.chakra = clamp(nextActor.chakra + (action.id==='guard'?3:0), 0, nextActor.maxChakra);
    logs.push(`${nextActor.name} uses ${action.label} and braces for the next attack.`);
    return true;
  }
  if (action.effect === 'wait') {
    nextActor.chakra = clamp(nextActor.chakra + 8, 0, nextActor.maxChakra);
    logs.push(`${nextActor.name} waits, watches the field, and recovers a little chakra.`);
    return true;
  }
  if (action.effect === 'focus') {
    nextActor.chakra = clamp(nextActor.chakra + 16, 0, nextActor.maxChakra);
    logs.push(`${nextActor.name} uses Chakra Focus and deliberately restores their flow.`);
    return true;
  }
  if (action.effect === 'veil') {
    nextActor.guarding = true;
    nextActor.guardSource = action.id;
    logs.push(`${nextActor.name} uses ${action.label}, making the next clean hit harder to land.`);
    return true;
  }
  if (action.effect === 'substitution') {
    Object.assign(nextActor,prepareSubstitution(nextActor));
    logs.push(`${nextActor.name} prepares Substitution: ${substitutionLabel(nextActor,nextActor.substitutionPrepared)}. Expires at the start of their next turn.`);
    return true;
  }
  return false;
}

function recordElementRead(elementReads, target, action, relation) {
  if (!action?.element || !target || !relation) return elementReads;
  return {
    ...elementReads,
    [target.id]: {
      ...(elementReads?.[target.id] || {}),
      [action.element]: relation
    }
  };
}

function cloneCombatants(state) {
  return state.combatants.map(c => ({
    ...c,
    equipment: [...(c.equipment || [])],
    supplies: { ...(c.supplies || {}) },
    actions: c.actions
  }));
}

function divertToDecoy(target,action,observer) {
  const phantomChance=phantomDoubleChance(observer,target,action);
  if(phantomChance&&Math.random()*100<phantomChance){
    Object.assign(observer,removeCondition(observer,'phantom-double'));
    return {target,diverted:true,phantom:true};
  }
  return divertToClone(target,action,Math.random,observer);
}

export function resolveSingleAction(state, actorId, actionId, targetId) { return resolveAction(state,actorId,actionId,targetId); }

// Synchronous prepaid Chain Arc adapter. Randomness (including nested reactions)
// comes from the settlement tape; always restore the ambient generator.
export function resolvePrepaidChainArc(state, actorId, component, targetIds, random, enhancedChain = null, onChainLink = null) {
  const actor=state.combatants.find(a=>a.id===actorId);
  if(component?.id!=='chain-arc'||typeof random!=='function')throw Error('Invalid prepaid Chain Arc');
  if(!actor||lockedTechnique(actor,component)||!canUse(actor,{...component,cost:0,reservedExecution:true}))return state;
  const action = enhancedChain
    ? {...component, label:enhancedChain.label, basePower:enhancedChain.power, accuracyBase:enhancedChain.accuracy, maxTargets:4, committedTargetIds:targetIds.slice(0,4)}
    : {...component, committedTargetIds:targetIds.slice(0,3)};
  return resolvePrepaidDamage(state, actorId, action, targetIds[0], random, enhancedChain, onChainLink);
}

// Only these three queued components accept this prepaid fallback path.
export function resolveReducedFusionAttack(state, actorId, component, band, targetIds, scale, random, packetBudgetLimit = null) {
  if (!['kunai-fan', 'cutting-gale', 'flame-arc'].includes(component?.id) ||
    !Number.isFinite(scale) || scale <= 0 || scale >= 1 || typeof random !== 'function' ||
    (packetBudgetLimit !== null && (!Number.isFinite(packetBudgetLimit) || packetBudgetLimit < 0))) {
    throw Error('Invalid reduced fusion component.');
  }
  const actor = state.combatants.find(member => member.id === actorId);
  if (!actor || lockedTechnique(actor, component)) return state;
  const action = {
    ...component,
    cost: 0,
    reservedExecution: true,
    projectilePaid: true,
    damageScale: scale * Number(component.damageScale ?? 1),
    packetBudgetLimit,
    committedTargetIds: targetIds.slice(0, component.maxTargets || 3),
    committedBand: band,
    committedBands: [band],
  };
  return resolvePrepaidDamage(state, actorId, action, targetIds[0], random);
}

function resolvePrepaidDamage(state, actorId, action, targetId, random, enhancedChain = null, onChainLink = null) {
  const previous=Math.random;
  try {
    Math.random=random;
    const draft = {...state,log:state.log||[]};
    const resolved=resolveAction(draft,actorId,action.id,targetId,false,null,action,enhancedChain,onChainLink);
    return resolved === draft ? state : {...resolved,turnIndex:state.turnIndex};
  } finally { Math.random=previous; }
}

function resolveAction(state, actorId, requestedActionId, preferredTargetId, impulse = false, reactionAction = null, prepaidAction = null, enhancedChain = null, onChainLink = null) {
  state=reconcileWaterPrisons(state);
  let actor = state.combatants.find(c => c.id === actorId);
  if (!actor || actor.hp <= 0) return state;

  let action = adaptChartedAction(state,wallAction(prepareWaterAction(actor,prepaidAction || reactionAction || actionForActor(actor, requestedActionId)),state));
  if(chartedActionUnavailable(state,action))return state;
  const cover = chartedAttackCover(state, actor, action, preferredTargetId, { knownOnly: false });
  const coverPoint = chartedCoverPoint(preferredTargetId);
  if (coverPoint && !cover) return state;
  if (cover && !coverPoint) {
    const intended = state.combatants.find(unit => unit.id === preferredTargetId);
    if (!chartedVisible(state, actor.side, intended)) return state;
  }
  if (cover && !canUse(actor, action)) return state;
  if(waterPrisonActionBlocked(actor,action?.id)||action?.canonicalWater&&(!canUse(actor,action)||action.waterPrisonCommand&&!waterPrisonCommands(actor).some(option=>option.id===action.id)))return state;
  if(action?.effect==='wire-snare-field')action={...action,committedToolField:toolFieldChoice(actor,action,state)};
  if(action&&canonicalTaijutsuAvailability(actor,action))return state;
  const flickerPlan=isBandMovementAction(action)?bodyFlickerPlan(state,actor,action,preferredTargetId):null;
  if(isBandMovementAction(action)){
    if(!flickerPlan)return state;
    action={...action,cost:Number(action.cost||0)+flickerPlan.extraCost};
    if(disabledReason(actor,action,state))return state;
  }
  if(terrainReason(state,actor,action))return state;
  if(action?.effect==='static-field'&&(staticFieldReason(state,actor,action)||!canUse(actor,action)))return state;
  if(action?.canonicalEarth&&(earthTechniqueReason(state,actor,action)||!canUse(actor,action)))return state;
  if(!cover&&action?.canonicalEarth&&action.targetType==='enemy'&&preferredTargetId!=null){
    const intended=state.combatants.find(member=>member.id===preferredTargetId);
    if(!intended||intended.hp<=0||intended.side===actor.side||!sensoryVisibleTo(actor,intended)||
       action.earthRestraint&&!earthControlTarget(actor,intended))return state;
  }
  if(action?.effect==='anchored-ground'&&!anchoredGroundRecipients(state,actor,anchorGroundBand(actor,action)).length)return state;
  if(action?.cinderUtility&&(cinderReason(state,actor,action,action.targetType==='enemy'?state.combatants.find(t=>t.id===preferredTargetId):null)||!canUse(actor,action)||action.targetType==='enemy'&&!detonationTarget(state,actor,state.combatants.find(t=>t.id===preferredTargetId))))return state;
  if(action?.effect==='sanctuary-cocoon'&&!cocoonEligible(actor,state.combatants.find(t=>t.id===preferredTargetId)))return state;
  if((action?.colonySupport||action?.commandSupport)&&!action.bandTargets&&!supportPlan(actor,state.combatants.find(t=>t.id===preferredTargetId),action,state))return state;
  if(action?.effect==='renga-snare'&&!snarePlan(state,actor,state.combatants.find(t=>t.id===preferredTargetId),action))return state;
  if(disarmBlocks(actor,action)||action?.id==='moro-shed-skin')return state;
  if(action?.effect==='moro-pursuit'&&!pursuitPlan(state,actor))return state;
  if(toolsReason(state,actor,action)||action?.toolsSpecialty&&!canUse(actor,action))return state;
  if((action?.id==='cinder-mine'||action?.id==='fire-wall'||action?.id?.startsWith('gento-')||action?.id?.startsWith('kageo-')||action?.id?.startsWith('tetsu-')||action?.id?.startsWith('gaku-')||action?.id?.startsWith('kanna-')||action?.id?.startsWith('nuri-')||action?.id?.startsWith('renga-')||action?.id?.startsWith('moro-')||action?.id?.startsWith('numako-')||action?.id?.startsWith('buntao-'))&&!canUse(actor,action))return state;
  if((action?.effect==='frog-transport'||action?.landingCrash)&&!frogPlan(state,actor,action))return state;
  if(action?.effect==='smoke-withdrawal'&&(!withdrawalPlan(state,actor,state.combatants.find(t=>t.id===preferredTargetId))||!canUse(actor,action)))return state;
  if(action?.arsenalAttack&&(arsenalReason(state,actor,action)||!canUse(actor,action)))return state;
  if(action?.effect==='storage-draw'&&(storageDrawReason(state,actor,action)||!canUse(actor,action)))return state;
  if(!cover&&action?.disarming&&!removableWeapon(state.combatants.find(t=>t.id===preferredTargetId)))return state;
  action=commitSenbon(actor,action);
  if(isTagBlast(action)){const plan=tagBlastPlan(state,actor,action,preferredTargetId);if(!plan)return state;action={...action,committedBlast:plan};preferredTargetId=plan.primary;}
  if(!cover&&action?.toolsSpecialty&&action.targetType==='enemy'&&(!state.combatants.some(t=>t.id===preferredTargetId&&relayTargetValid(actor,t))))return state;
  if(!cover&&action?.ricochet&&!ricochetPath(state,actor,state.combatants.find(a=>a.id===preferredTargetId)))return state;
  if(lockedTechnique(actor,action))return state;
  if(['sealing-array','sealing-lockdown','sealing-lock'].includes(action?.effect)&&!canUse(actor,action))return state;
  if(action?.effect==='sealing-lock'&&!chakraLockTarget(actor,state.combatants.find(t=>t.id===preferredTargetId)))return state;
  if(action?.effect==='sealing-lockdown'){action={...action,committedLockdownBand:action.committedLockdownBand||lockdownBand(actor)};if(!action.reservedExecution&&!lockdownTargets(state,actor,action).length)return state;}
  if(puppetReason(state,actor,action))return state;
  if(wallReason(state,actor,action)||action?.effect==='gust-step'&&!gustStepPlan(state,actor,action))return state;
  // Conditional turn retention belongs to the timeline resolver.
  if(['pivot','quick-swap'].includes(action?.effect))return state;
  if(action?.effect?.startsWith('elite-')&&!canUse(actor,action))return state;
  if(action?.effect==='seal-break'&&(!canUse(actor,action)||!selectedSealBreak(state,actor,state.combatants.find(a=>a.id===preferredTargetId),action)))return state;
  if(action?.effect==='sealing-reserve'&&reserveReleaseReason(actor))return state;
  if(action?.effect==='sealing-status'&&!canUse(actor,action))return state;
  if(action?.groupConcealment&&(!action.requiresAny.some(id=>actor.actions?.some(move=>move.id===id))||!canUse(actor,action)))return state;
  if((action?.chakraShockwave||action?.signatureSuppression||action?.canonicalChakraPulse)&&!canUse(actor,action))return state;
  if(action?.clinicalTreatment&&!(prepaidAction?canUse(actor,{...action,cost:0,reservedExecution:true}):canUse(actor,action)))return state;
  if(action?.phoenixVolley&&!prepaidAction&&!canUse(actor,action))return state;
  if (!action || !(prepaidAction?canUse(actor,{...action,cost:0,reservedExecution:true}):canUse(actor, action))) {
    if(prepaidAction)return state;
    action = firstUsable(actor, candidate => candidate.targetType === 'enemy') || firstUsable(actor);
  }
  if (!action) return state;
  const tilePlan = action.chartedArea ? chartedAreaPlan(state,actor,action,action.chartedCenter,
    action.chartedPlacement ? {knownOnly:false} : undefined) : null;
  if(tilePlan&&!tilePlan.legal)return state;
  const tileTargets = tilePlan ? chartedAreaRecipients(state,actor,tilePlan.tiles,action,action.chartedCenter) : null;

  if(isBandAttack(action)&&!action.committedTargetIds){action=commitBandTargets(state,actor,action,preferredTargetId);if(!action)return state;}
  if(action.sharedTargetBudget&&!action.sharedBudgetCommitted){const n=action.committedTargetIds.length;action={...action,basePower:action.basePower/n,powerPerHit:action.powerPerHit/n,sharedBudgetCommitted:true};}
  const bandIds=isBandAttack(action)?remainingBandTargets(state,actor,action):null;
  if(bandIds&&!bandIds.length)return state;
  if(bandIds)preferredTargetId=bandIds[0];
  const fanIds=isShurikenFan(action)?fanChoices(state,actor):null;
  if(fanIds&&!validFanTargets(state,actor,fanIds))return state;
  if(fanIds)preferredTargetId=fanIds[0];
  if(action.effect==='sensory-hunter-lock'&&!sensoryTargetValid(actor,state.combatants.find(a=>a.id===preferredTargetId)))return state;
  if(action.effect==='toxin-coat'&&!preferredTargetId)preferredTargetId=actor.id;
  const targetSide = action.targetType==='ally'?actor.side:actor.side === 'ally' ? 'enemy' : 'ally';
  let target = cover || (tileTargets ? tileTargets[0] || null : action.targetType === 'self' ? null :action.targetType==='any'?state.combatants.find(a=>a.id===preferredTargetId): (action.targetType==='ally'||['quiet-footfall','call-opening'].includes(action.effect))?(['summon-purify','sanctuary-cocoon','medical-stabilize','medical-extraction','chakra-tether','body-flicker-rescue-dash'].includes(action.effect)?state.combatants.filter(a=>a.side===targetSide):living(state.combatants,targetSide)).find(a=>a.id===preferredTargetId):chooseTarget(state, targetSide, preferredTargetId));
  if (action.targetType !== 'self' && !tilePlan && !target) return state;
  if(!cover&&isChartedBattlefield(state)&&action.targetType==='enemy'&&!tilePlan&&
     (!target||!formationPlanForAction(state,actor,action,target).legal))return state;
  if(action.canonicalWater&&!waterTargetValid(actor,target,action))return state;
  if(!cover&&action.canonicalWater&&!action.bandTargets&&action.id!=='water-bullet'&&!action.waterPrisonCommand&&target?.id!==preferredTargetId)return state;
  if(action.earthRestraint&&!earthControlTarget(actor,state.combatants.find(member=>member.id===preferredTargetId)))return state;
  if(action.effect==='sealing-status'&&!relayTargetValid(actor,state.combatants.find(a=>a.id===preferredTargetId)))return state;
  if(['sealing-barrier','sealing-fortify','sealing-anchor'].includes(action.effect)&&!supportTargetValid(actor,target,action,state))return state;
  if(action.effect==='opening-call'&&!relayTargetValid(actor,target)||action.effect==='route-callout'&&!supportTargetValid(actor,target,action,state))return state;
  if(action.effect?.startsWith('stealth-')&&!stealthTargetValid(state,actor,action,target))return state;
  if(action.effect==='advanced-relay'&&!relayTargetValid(actor,target)||action.effect==='predicted-counter'&&(!supportTargetValid(actor,target,action,state)||!predictionRecipient(target)))return state;
  if(action.effect?.startsWith('relay-')&&!relayTargetValid(actor,target))return state;
  if(action.effect?.startsWith('sensory-')&&action.targetType==='enemy'&&!sensoryTargetValid(actor,target))return state;
  if(action.targetType==='enemy'&&!action.area&&!sensoryVisibleTo(actor,target))return state;
  if(target?.kind==='puppet'&&action.category==='Genjutsu')return state;
  if(elementalTargetReason(target,action)||isAdvancedGenjutsu(action)&&!genjutsuTargetEligible(actor,target))return state;
  if(['cure','wake','release','buff','heal','rinse','clearing-gust','quiet-footfall','call-opening','formation-shift-ally','cleanse-one','medical-stabilize','medical-extraction','medical-triage','medical-tempo','medical-stimulant','medical-purify','medical-regenerate','medical-party-heal','medical-party-buff','toxin-coat','toxin-assess','toxin-suppress','toxin-antidote','puppet-shelter','puppet-fortress','chakra-guard','chakra-barrier','wind-screen','wind-deflection','fan-screen'].includes(action.effect)&&!supportTargetValid(actor,target||actor,action,state))return state;
  if(action.effect==='chakra-tether'&&!tetherPlan(state,actor,target,action)||action.effect==='chakra-thread'&&!threadPlan(state,actor,action))return state;
  if(action.effect==='medical-extraction'&&!medicalExtractionPlan(actor,target,state))return state;
  const clinicalPlan=action.clinicalTreatment?clinicalTreatmentPlan(actor,target,action):null;
  if(action.clinicalTreatment&&!clinicalPlan)return state;
  if(action.medicalDiagnostic&&!supportTargetValid(actor,target,action,state))return state;
  if(isSummonSupport(action)&&!supportPlan(actor,target,action,state))return state;
  if(action.effect==='transformation'&&!disguiseContext(state,actor,action.disguiseChoice||disguiseChoice(state,actor)))return state;
  const committedDecoys=action.effect==='clone'?clonePlan(state,actor,action.committedClonePriority||actor.clonePriority):null;
  if(action.effect==='clone'&&!committedDecoys)return state;
  if(action.material&&Number(state.inventory?.[action.material]||0)<toxinMaterialCost(action))return state;

  if(action.houndingRush)action={...action,houndingMarked:hasCondition(target,'mark-prey'),houndingRetreat:action.houndingRetreat??!!actor.summonReactions?.houndingRetreat};
  if(action.chainSequence&&action.sequenceWasSlowed===undefined)action={...action,sequenceWasSlowed:chainSlowed(target)};
  if(!cover&&!action.quickdrawChecked&&!action.counterattack&&!action.noReactions&&action.basePower>0&&!action.area&&!action.bandTargets&&formationMode(action)==='contact'){const beforeBand=formationBandOf(actor);state=resolveQuickdrawCounters(state,actor.id);actor=state.combatants.find(a=>a.id===actorId);target=target&&state.combatants.find(a=>a.id===target.id);if(!actor||actor.hp<=0)return state;if(beforeBand!==formationBandOf(actor)){const plan=formationPlanForAction(state,actor,action,target);if(!plan.legal||plan.bandsMoved)return {...state,turnIndex:state.turnIndex+1,log:[...state.log,'Interception displacement prevents the Contact action.'].slice(-18)};}}
  state=spendArsenal(state,actor,action);
  if(trapMove(action))state=spendTrapSupplies(state,actor,action);
  if(action.ownedMaterial)state=spendOwnedMaterial(state,actor.id,action.material,toxinMaterialCost(action));
  const nextWalls=structuredClone(state.bandWalls||{});
  let nextChartedBattlefield = state.chartedBattlefield;
  function mergeReplyTerrain(reply) {
    Object.assign(nextWalls, reply.bandWalls || {});
    if (reply.chartedBattlefield) nextChartedBattlefield = reply.chartedBattlefield;
  }
  const nextCombatants = breakQuietPreparations(cloneCombatants(state),actor,action);
  const nextActor = nextCombatants.find(c => c.id === actor.id);
  const executingCastId = action.reservedExecution && action.id === nextActor.casting?.actionId ? action.id : null;
  const vitalityTargets = state.missionEncounter?.missionId && nextActor.side === 'enemy' &&
    !prepaidAction && !reactionAction ? new Set() : null;
  if(!reactionAction)clearPackGuard(nextCombatants,nextActor.id);
  if(nextActor.braceCommandGuard&&!reactionAction){nextActor.guarding=false;nextActor.guardSource=null;nextActor.braceCommandGuard=false;}
  if(action.id==='sword-quickdraw')action={...action,quickdrawReady:action.quickdrawReady??swordReady(nextActor)};
  if(action.targetType==='enemy'&&(action.weaponSkill==='Blade'||action.requiredEquipment?.includes('Sword')))nextActor.bladeState='Drawn';
  action=commitStealthAction(nextActor,action);
  if(action.puppetAmmo&&!action.puppetAmmoPaid)nextActor.supplies={...nextActor.supplies,Senbon:nextActor.supplies.Senbon-action.puppetAmmo};
  let nextTarget = target ? nextCombatants.find(c => c.id === target.id) : null;
  const logs = [];
  let focusInterrupt;
  const oilFields=activeOil(state),spentOil=new Set();
  let nextElementReads = state.elementReads || {};
  let nextGauge=state.gauge?{...state.gauge,readyAt:{...(state.gauge.readyAt||{})},turns:{...(state.gauge.turns||{})}}:state.gauge;
  let guardBreakerPunished=false;

  function replyWithStaff(defender,attacker,incoming,vault){
    const replyAction=staffReply(defender,incoming,vault);
    if(!replyAction||!counterActorReady(defender)||attacker.hp<=0||!relayTargetValid(defender,attacker)||!canUse(defender,replyAction)||toolsReason(state,defender,replyAction))return false;
    const snapshot={...state,chartedBattlefield:nextChartedBattlefield,combatants:nextCombatants,bandWalls:nextWalls,gauge:nextGauge,log:[]};
    if(!vault)defender.ironCircleUsedTurn=Number(defender.conditionTurn||0);
    const plan=formationPlanForAction(snapshot,defender,replyAction,attacker);if(!plan.legal||plan.bandsMoved)return false;
    const reply=resolveAction(snapshot,defender.id,replyAction.id,attacker.id,false,replyAction);
    mergeReplyTerrain(reply);if(reply.gauge)nextGauge=reply.gauge;
    for(const updated of reply.combatants){const existing=nextCombatants.find(a=>a.id===updated.id);if(existing)Object.assign(existing,updated);}
    logs.push(`${defender.name} triggers ${replyAction.label}.`,...reply.log);return true;
  }
  function replyWithKunai(defender,attacker,incoming,adaptive){
    const replyAction=kunaiReplyAction(defender,incoming,adaptive);
    if(!replyAction||!counterActorReady(defender)||attacker.hp<=0||!relayTargetValid(defender,attacker)||!canUse(defender,replyAction)||toolsReason(state,defender,replyAction))return false;
    const snapshot={...state,chartedBattlefield:nextChartedBattlefield,combatants:nextCombatants,bandWalls:nextWalls,gauge:nextGauge,log:[]};
    const plan=formationPlanForAction(snapshot,defender,replyAction,attacker);if(!plan.legal||plan.bandsMoved)return false;
    const beforeAmmo=Number(defender.supplies?.Kunai||0);
    const reply=resolveAction(snapshot,defender.id,replyAction.id,attacker.id,false,replyAction);
    if(Number(reply.combatants.find(a=>a.id===defender.id)?.supplies?.Kunai)!==beforeAmmo-1)return false;
    mergeReplyTerrain(reply);if(reply.gauge)nextGauge=reply.gauge;
    for(const updated of reply.combatants){const existing=nextCombatants.find(a=>a.id===updated.id);if(existing)Object.assign(existing,updated);}
    if(!adaptive)defender.cooldowns={...defender.cooldowns,'counter-throw':3};
    logs.push(`${defender.name} triggers ${adaptive?'Adaptive Kunai Counter':'Counter Throw'}.`,...reply.log);return true;
  }
  function replyWithTaijutsu(defender, attacker, replyAction){
    if(!replyAction||!counterActorReady(defender)||attacker.hp<=0||!relayTargetValid(defender,attacker)||!canUse(defender,replyAction))return false;
    const snapshot={...state,chartedBattlefield:nextChartedBattlefield,combatants:nextCombatants,bandWalls:nextWalls,gauge:nextGauge,log:[]};
    const plan=formationPlanForAction(snapshot,defender,replyAction,attacker);
    if(!plan.legal||plan.bandsMoved)return false;
    const reply=resolveAction(snapshot,defender.id,replyAction.id,attacker.id,false,replyAction);
    if(reply===snapshot)return false;
    mergeReplyTerrain(reply);
    if(reply.gauge)nextGauge=reply.gauge;
    for(const updated of reply.combatants){
      const existing=nextCombatants.find(a=>a.id===updated.id);
      if(existing)Object.assign(existing,updated);
    }
    if(replyAction.id==='guard-counter')Object.assign(defender,consumeGuardCounter(defender));
    logs.push(`${defender.name} triggers ${replyAction.label}.`,...reply.log);
    return true;
  }
  const inventory=action.material?{...state.inventory,[action.material]:state.inventory[action.material]-toxinMaterialCost(action)}:state.inventory;

  const supplyCost = action.projectilePaid?null:projectileCostLabel(action);
  if (supplyCost) {
    nextActor.supplies = spendProjectileSupply(nextActor.supplies, action);
    logs.push(`${nextActor.name} commits ${supplyCost} from carried supply.`);
  }

  if(action.oncePerEncounter)nextActor.encounterUses={...nextActor.encounterUses,[action.id]:true};
  action=commitCoordinated(nextActor,action);
  const actionCost = prepaidAction?0:effectiveActionCost(nextActor, action);
  const chakraBeforePayment = nextActor.chakra;
  if (actionCost) nextActor.chakra = clamp(nextActor.chakra - actionCost, 0, nextActor.maxChakra);
  const releasedCast = executingCastId ? nextActor.casting : null;
  const paidTechnique = releasedCast ? releasedCast.rolledAction || techniqueById(executingCastId) : action;
  const chakraPaid = releasedCast ? releasedCast.reservedChakra : chakraBeforePayment - nextActor.chakra;
  const chakraTaijutsu = paidTechnique?.menu === 'Fight' && paidTechnique.combatUsable &&
    paidTechnique.category === 'Taijutsu';
  const paidMissionJutsu = !prepaidAction && !reactionAction && chakraPaid > 0 &&
    (isJutsuProficiencyEligible(paidTechnique) || chakraTaijutsu);
  const creditChakraDamage = (recipient, damage) => {
    if (paidMissionJutsu && recipient.side === 'enemy' && damage > 0) {
      recordCombatAttribute(state, nextActor, 'Chakra');
    }
  };
  const creditChakraHealing = (recipient, healed) => {
    if (paidMissionJutsu && recipient.side === 'ally' && healed > 0) {
      recordCombatAttribute(state, nextActor, 'Chakra');
    }
  };
  if(action.fastRecovery&&!reactionAction)nextActor.pendingGaugeAdvance=Number(nextActor.pendingGaugeAdvance||0)+action.fastRecovery;
  if(action.earthRecovery&&!reactionAction)nextActor.pendingFormationRecovery=Number(nextActor.pendingFormationRecovery||0)+action.earthRecovery;
  if(action.medicalPrecisionHeal&&!reactionAction)nextActor.pendingFormationRecovery=Number(nextActor.pendingFormationRecovery||0)+10;
  nextActor.pose = action.pose;
  if(action.landingCrash){
   const beforeLeap={...state,combatants:structuredClone(nextCombatants)},moving={...state,combatants:nextCombatants,gauge:nextGauge,log:[]};
   moveFrogGroup(moving,nextActor,frogPlan(moving,nextActor,action),logs);
   const reacted=resolveQuickdrawEntry(beforeLeap,moving,nextActor.id);
   if(reacted!==moving){mergeReplyTerrain(reacted);for(const updated of reacted.combatants){const old=nextCombatants.find(a=>a.id===updated.id);if(old)Object.assign(old,updated);}nextGauge=reacted.gauge;logs.push(...reacted.log);}
  }

  if(action.effect!=='transformation')nextActor.disguise=null;
  let nextThreadObjects=state.threadObjects,nextSensoryEvents=state.sensoryEvents;
  function beginAttackAttempt() {
    const attackActor={...nextActor};
    if(flickerOpening(attackActor,action))Object.assign(nextActor,removeCondition(nextActor,'flicker-opening'));
    const commandedBonus=commandedStrikeApplies(attackActor,action);
    if(huntOrderApplies(attackActor,nextTarget,action))Object.assign(nextActor,removeCondition(nextActor,'hunt-order'));
    if(commandedBonus){Object.assign(nextActor,removeCondition(nextActor,'commanded-strike'));logs.push(`${nextActor.name}'s Commanded Strike is spent.`);}
    if(nextActor.conditions?.['accuracy-down']?.consumeOnAttack)Object.assign(nextActor,removeCondition(nextActor,'accuracy-down'));
    if(action.id==='braced-thrust'&&hasOrdinaryGuard(nextActor)){nextActor.guarding=false;nextActor.guardSource=null;logs.push(`${nextActor.name} commits ordinary Guard to Braced Thrust.`);}
    if(nextActor.conditions?.['damage-down']?.consumeOnAttack&&(!nextActor.conditions['damage-down'].physicalOnly||['taijutsu','weapon'].includes(action.formula))&&action.basePower>0){Object.assign(nextActor,removeCondition(nextActor,'damage-down'));logs.push(`${nextActor.name}'s next-attack penalty is spent.`);}
    const pendingCoating=action.toxinAttemptCommitted?action.toxinDelivery:coatingAttempt(actor,action);if(pendingCoating){if(action.puppetCommand){const puppet=activePuppet({combatants:nextCombatants},nextActor);if(puppet){puppet.moduleCoatings={...puppet.moduleCoatings};delete puppet.moduleCoatings[pendingCoating.carrier];}nextActor.puppetState={...nextActor.puppetState,modulePayload:{...nextActor.puppetState.modulePayload}};delete nextActor.puppetState.modulePayload[pendingCoating.carrier];}else nextActor.toxinCoating=null;logs.push(`${pendingCoating.carrier}'s prepared coating is spent on this attack attempt.`);}
    return { attackActor, commandedBonus, pendingCoating };
  }
  if (cover) {
    const { attackActor } = beginAttackAttempt();
    const damage = coverImpact(attackActor, action, cover, .88 + Math.random() * .24);
    nextChartedBattlefield = damageChartedCover(state, cover.point, damage).chartedBattlefield;
    const remaining = cover.hp - damage;
    if (chartedSurveyedTiles(state, 'ally').has(chartedTileKey(cover.point))) {
      const location = chartedTileLabel(cover.point);
      logs.push(`${nextActor.name} uses ${action.label} on ${cover.name} at ${location} for ${damage} damage. ${remaining ? `${remaining}/${cover.maxHp} HP remains.` : 'Cover destroyed.'}`);
    } else {
      logs.push(`${nextActor.name} uses ${action.label}. The impact is outside the squad's surveyed ground.`);
    }
  } else if(action.effect==='canonical-clinch-break'){
   resolveCanonicalTaijutsuEscape({state:{...state,combatants:nextCombatants,gauge:nextGauge},actor:nextActor,action,logs});
  } else if(action.effect==='renga-snare'){
   const runtime={...state,combatants:nextCombatants,gauge:nextGauge,log:[]},result=executeSnare(runtime,nextActor,nextTarget,action,logs,resolveQuickdrawEntry);
   for(const updated of result.combatants){const old=nextCombatants.find(a=>a.id===updated.id);if(old)Object.assign(old,updated);}nextGauge=result.gauge;logs.push(...result.log);
  } else if(action.effect==='moro-pursuit'){
   const before={...state,combatants:structuredClone(nextCombatants)},moving={...state,combatants:nextCombatants,gauge:nextGauge,log:[]};
   const moved=moveThroughWindPath(moving,nextActor,'Front',logs);nextActor.formationShiftBandsThisTurn=Number(nextActor.formationShiftBandsThisTurn||0)+moved;
   let result=resolveQuickdrawEntry(before,moving,nextActor.id),mover=result.combatants.find(a=>a.id===nextActor.id);
   const victim=mover.hp>0&&formationBandOf(mover)==='Front'?result.combatants.find(t=>t.side!==mover.side&&t.hp>0&&sensoryVisibleTo(mover,t)&&formationPlanForAction(result,mover,MORO_STRIKE,t).legal):null;
   if(victim)result=resolveAction(result,mover.id,MORO_STRIKE.id,victim.id,false,MORO_STRIKE);
   for(const updated of result.combatants){const old=nextCombatants.find(a=>a.id===updated.id);if(old)Object.assign(old,updated);}nextGauge=result.gauge;logs.push(...result.log);
  } else if(action.effect==='frog-transport'){
   const beforeLeap={...state,combatants:structuredClone(nextCombatants)},moving={...state,combatants:nextCombatants,gauge:nextGauge,log:[]},plan=frogPlan(moving,nextActor,action);
   moveFrogGroup(moving,nextActor,plan,logs);let reacted=moving;
   for(const movedId of [nextActor.id,...(plan?.ids||[])])reacted=resolveQuickdrawEntry(beforeLeap,reacted,movedId);
   if(reacted!==moving){mergeReplyTerrain(reacted);for(const updated of reacted.combatants){const old=nextCombatants.find(a=>a.id===updated.id);if(old)Object.assign(old,updated);}nextGauge=reacted.gauge;logs.push(...reacted.log);}

  } else if(action.effect==='oil-slick'){placeOil(nextActor,action);logs.push(`${nextActor.name} places Oil Slick for2 subsequent own turns.`);
  } else if(action.effect==='smoke-withdrawal'){applyWithdrawal({...state,combatants:nextCombatants},nextActor,nextTarget,logs);
  } else if(resolveWaterSupport({state:{...state,combatants:nextCombatants,gauge:nextGauge},actor:nextActor,target:nextTarget,action,logs})){
    // Resolved by the Water support lifecycle.
  } else if(action.effect==='cinder-mine'){placeCinderMine(nextActor,action,logs);
  } else if(action.effect==='cinder-inspect'){inspectCinder({...state,combatants:nextCombatants},nextActor,logs);
  } else if(action.effect==='cinder-disarm'){disarmCinder({...state,combatants:nextCombatants},nextActor,logs);
  } else if(action.effect==='cinder-detonate'){const mines={...state,combatants:nextCombatants};detonateMine(mines,detonationTarget(mines,nextActor,nextTarget),nextTarget,logs);
  } else if(action.effect==='slick-ground'){placeSlickGround({...state,combatants:nextCombatants,bandWalls:nextWalls},nextActor,action,logs);
  } else if (action.effect === 'ground-shift') {
    const runtime = { ...state, combatants: nextCombatants, bandWalls: nextWalls };
    const selectedTerrain = action.committedTerrain || terrainChoice(nextActor);
    const touchesGroundedOccupant = nextCombatants.some(target => target.hp > 0 && target.side === selectedTerrain.side &&
      formationBandOf(target) === selectedTerrain.band && !target.airborne && target.grounded !== false);
    if (shiftGround(runtime, nextActor, action, logs, Math.random, creditChakraDamage) && touchesGroundedOccupant && !prepaidAction) {
      recordTerrainFollowupPractice(runtime, nextActor, action.id, selectedTerrain.band);
    }
  } else if(action.effect==='static-field'){
    placeStaticField({...state,combatants:nextCombatants,bandWalls:nextWalls},nextActor,action,logs,Math.random,creditChakraDamage);
  } else if(action.effect==='fire-wall'){placeFireWall(nextActor,action,logs);
  } else if(['tool-smoke','tool-caltrops','tool-trapline','tool-kill-zone','wire-snare-field'].includes(action.effect)){placeToolField(nextActor,action,logs);
  } else if(action.effect==='tool-flash'){for(const id of bandIds){const victim=nextCombatants.find(a=>a.id===id);if(Math.random()*100<flashChance(nextActor,victim)){Object.assign(victim,applyCondition(victim,'flash-accuracy-down','physical',{power:15,turns:1,sourceTag:'flash'}));logs.push(`${victim.name} is exposed to Flash Bomb Burst: Accuracy −15 for1 turn.`);}else logs.push(`${victim.name} resists Flash Bomb Burst.`);}
  } else if(['sealing-array','sealing-lockdown'].includes(action.effect)){applySealingArray({...state,combatants:nextCombatants},nextActor,action,logs);
  } else if(action.effect==='sealing-lock'){const diversion=divertToClone(nextTarget,action,Math.random,nextActor);Object.assign(nextTarget,diversion.target);if(!diversion.diverted&&Math.random()*100<capstoneChance(nextActor,nextTarget)){Object.assign(nextTarget,applyCondition(nextTarget,'sealing-chakra-lock','sealing',{...sealMetadata(nextActor,action),turns:1}));logs.push(`${nextTarget.name}: Chakra-costing techniques sealed for1 target turn.`);}else logs.push('Chakra Lock Seal fails to attach.');
  } else if(action.effect==='seal-break'){const choice=selectedSealBreak(state,nextActor,nextTarget,action);if(choice&&Math.random()*100<sealBreakChance(nextActor,choice)){removeSelectedSeal(nextTarget,choice);logs.push(`${action.label} removes ${choice.label}.`);}else logs.push('Seal Break fails; the selected effect remains.');
  } else if(action.effect==='sealing-dampening'){const choice=action.committedDampening||dampeningChoice(nextActor);Object.assign(nextActor,applyCondition(nextActor,'sealing-dampening','sealing',{...sealMetadata(nextActor,action),...choice,side:nextActor.side,turns:2}));logs.push(`${nextActor.name} seals allied ${choice.band}: ${choice.element} HP damage −35% for2 own turns.`);
  } else if(isTagBlast(action)){
    const plan=action.committedBlast,primary=blastRecipient({...state,combatants:nextCombatants},nextActor,plan,plan.targets[0]);
    if(!primary)logs.push(`${action.label} has no valid committed target. Supplies remain spent.`);
    else if(Math.random()*100>=accuracyFor(nextActor,primary,action,{...state,combatants:nextCombatants}))logs.push(`${action.label} placement misses. Supplies remain spent.`);
    else for(const entry of plan.targets){
      const recipient=blastRecipient({...state,combatants:nextCombatants},nextActor,plan,entry);if(!recipient)continue;
      const packet={...action,id:`${action.id}-blast`,label:`${action.label}${entry.friendly?' friendly':''} blast`,effect:null,tagBlastPacket:true,basePower:entry.power,targetType:'any',toolsSpecialty:false,requiredPriority:null,requiredEquipment:[],projectileChoices:null,projectileCost:{},material:null,ownedMaterial:false,cooldown:0,noReactions:true,noCombination:true,committedBlast:null};
      const reply=resolveAction({...state,chartedBattlefield:nextChartedBattlefield,combatants:nextCombatants,bandWalls:nextWalls,gauge:nextGauge,inventory,log:[]},actorId,packet.id,recipient.id,false,packet);
      mergeReplyTerrain(reply);if(reply.gauge)nextGauge=reply.gauge;
      for(const updated of reply.combatants){const existing=nextCombatants.find(a=>a.id===updated.id);if(existing)Object.assign(existing,updated);}logs.push(...reply.log);
    }
  } else if(action.effect==='sealing-reserve'){const amount=nextActor.chakraReserve.amount;Object.assign(nextActor,releaseChakraReserve(nextActor));logs.push(`${nextActor.name} releases ${amount} stored Chakra; this mission reserve is spent.`);
  } else if(action.effect==='sealing-status'){
    const shedChance=accuracyFor(nextActor,nextTarget,action,{...state,combatants:nextCombatants}),shed=spendShed(nextTarget,action,logs);let attached=false;
    let diversion=divertToClone(nextTarget,action,Math.random,nextActor);Object.assign(nextTarget,diversion.target);
    if(diversion.diverted)logs.push(`${action.label} is wasted on ${nextTarget.name}'s clone.`);
    else if(nextTarget.controlImmune||action.sealCondition==='sealing-bind'&&nextTarget.bindImmune)logs.push(`${nextTarget.name} is immune to ${action.label}.`);
    else if(Math.random()*100<shedChance){attached=true;
      if(action.sealDirection){
        const to=action.sealDirection==='Back'?pushDestination(state,nextTarget):pullDestination(state,nextTarget);
        if(to&&massAllows(nextTarget,action)&&!consumeSealingAnchor(nextTarget,logs)){moveThroughWindPath({...state,combatants:nextCombatants},nextTarget,to,logs);logs.push(`${action.label} moves ${nextTarget.name} to ${nextTarget.formationBand}.`);}
        else {const delay=applyInstantDelay(nextGauge,nextTarget,10,meterSpeed(nextTarget));logs.push(`${action.label}:displacement blocked; Delay ${delay}.`);}
      }else {Object.assign(nextTarget,applyCondition(nextTarget,action.sealCondition,'sealing',{power:action.sealPower,turns:action.sealTurns||2,...sealMetadata(nextActor,action)}));logs.push(`${action.label} applies to ${nextTarget.name} for${action.sealTurns||2} target turns.`);}
    }else logs.push(`${action.label} fails to attach to ${nextTarget.name}.`);
    if(shed)shedRetreat({...state,combatants:nextCombatants},nextTarget,!attached,logs);
  } else if(action.effect==='sealing-anchor'){Object.assign(nextTarget,applyCondition(nextTarget,'sealing-anchor','sealing',{turns:2,...sealMetadata(nextActor,action)}));logs.push(`${nextTarget.name} receives Anchoring Seal:next hostile forced move blocked.`);
  } else if(action.effect==='sealing-fortify'){Object.assign(nextTarget,applyCondition(nextTarget,action.sealCondition,'sealing',{power:action.sealPower,turns:2,...sealMetadata(nextActor,action)}));logs.push(`${nextTarget.name} receives Fortifying Seal:physical damage -10% for2 own turns.`);
  } else if(action.effect==='sealing-barrier'){Object.assign(nextTarget,applyCondition(nextTarget,'barrier','sealing',{...sealMetadata(nextActor,action),integrity:Math.round(action.barrierValue*suppressedOutput(nextActor)),turns:action.barrierTurns,layeredBarrier:true}));logs.push(`${nextTarget.name} receives ${Math.round(action.barrierValue*suppressedOutput(nextActor))} Barrier from ${action.label}.`);
  } else if(action.effect?.startsWith('elite-')){const runtime={...state,combatants:nextCombatants,gauge:nextGauge};applyEliteSensory(runtime,nextActor,action,logs);nextSensoryEvents=runtime.sensoryEvents;
  } else if(action.effect==='tactical-advance'){applyTacticalAdvance({...state,combatants:nextCombatants,gauge:nextGauge},nextActor,logs);
  } else if(action.effect==='sensory-hunter-lock'){applyHunterLock(nextActor,nextTarget,logs);
  } else if(action.effect==='advanced-relay'){markAdvanced(nextActor,nextTarget,action.id);logs.push(`${nextActor.name} uses ${action.label} on ${nextTarget.name}.`);const read=castReadReport({...state,combatants:nextCombatants},nextActor.side,nextTarget);if(read){logs.push(castReadText(read));if(nextTarget.side==='enemy')nextTarget.casting={...nextTarget.casting,publicLabel:read.name||'Unidentified technique'};}
  } else if(action.effect==='predicted-counter'){preparePrediction(nextActor,nextTarget);logs.push(`${nextTarget.name} prepares Predicted Counter:next direct attack +15 Evasion.`);
  } else if(action.effect?.startsWith('stealth-')){applyStealthAction({...state,combatants:nextCombatants},nextActor,action,nextTarget,logs);
  } else if(action.effect==='opening-call'){markOpening(nextActor,nextTarget,'opening');logs.push(`${nextActor.name} calls an opening on ${nextTarget.name}.`);
  } else if(action.effect==='route-callout'){applyRoute(nextActor,nextTarget);logs.push(`${nextActor.name} calls a safe route for ${nextTarget.name}.`);
  } else if(action.effect?.startsWith('relay-')){applyRelayAction(nextActor,nextTarget,action,logs);
  } else if(action.effect?.startsWith('sensory-')){applySensoryAction({...state,combatants:nextCombatants},nextActor,action,nextTarget,logs);
  } else if(action.effect==='puppet-deploy'){nextActor.puppetState={...nextActor.puppetState,deployed:true,upkeepTurn:Number(nextActor.conditionTurn||0)};nextCombatants.push(puppetActor(nextActor));logs.push(`${nextActor.name} deploys Field Training Puppet; no independent action.`);
  } else if(action.effect==='puppet-recall'){const puppet=activePuppet({combatants:nextCombatants},nextActor);nextActor.puppetState={...nextActor.puppetState,integrity:puppet.hp,deployed:false,modulePayload:null};nextCombatants.splice(nextCombatants.indexOf(puppet),1);logs.push('Puppet recalled; Integrity and cooldowns retained.');
  } else if(action.effect==='puppet-shelter'){const p=activePuppet({combatants:nextCombatants},nextActor);nextTarget.puppetShelter={...puppetSource(nextActor,p),armedAt:Number(nextActor.conditionTurn||0)};logs.push(`${nextTarget.name} receives Shelter Frame until the next owner turn.`);
  } else if(action.effect==='puppet-fortress'){const p=activePuppet({combatants:nextCombatants},nextActor);for(const id of bandIds){const recipient=nextCombatants.find(a=>a.id===id);Object.assign(recipient,applyCondition(recipient,'barrier','puppet',{turns:2,integrity:28,damageOnly:true,puppetSource:puppetSource(nextActor,p)}));logs.push(`${recipient.name} receives Fortress Frame:28 non-additive Barrier.`);}
  } else if(action.effect==='puppet-step'){const puppet=activePuppet({combatants:nextCombatants},nextActor),plan=puppetStepPlan(state,actor,action);moveThroughWindPath({...state,combatants:nextCombatants},puppet,plan.to,logs);logs.push(`Puppet moves to ${plan.to}; owner stays put.`);
  } else if(action.effect==='puppet-brace'){activePuppet({combatants:nextCombatants},nextActor).braceTurns=3;logs.push('Puppet Brace: physical damage -20% for two owner turns.');
  } else if(action.effect==='puppet-repair'){const puppet=activePuppet({combatants:nextCombatants},nextActor);puppet.hp=Math.min(50,puppet.hp+20);logs.push(`Field Rigging restores Integrity to ${puppet.hp}/50.`);
  } else if(action.effect==='chakra-thread'){const plan=threadPlan(state,nextActor,action);nextThreadObjects=applyThread(state.threadObjects,nextActor,plan);logs.push(`${nextActor.name} uses Chakra Thread: ${plan.label}.`);
  } else if(action.effect==='chakra-tether'){const plan=tetherPlan(state,nextActor,nextTarget,action);moveThroughWindPath({...state,combatants:nextCombatants},nextTarget,plan.to,logs);logs.push(`${nextActor.name} pulls ${nextTarget.name} ${plan.from} → ${plan.to}; no healing, stabilization or extra action.`);
  } else if(flickerPlan){
    executeBodyFlicker({...state,combatants:nextCombatants},nextActor,action,nextTarget,flickerPlan,logs);
  } else if(action.effect==='gust-step'){const plan=gustStepPlan(state,nextActor,action),crossed=moveThroughWindPath({...state,combatants:nextCombatants},nextActor,plan.to,logs);nextActor.formationShiftBandsThisTurn=Number(nextActor.formationShiftBandsThisTurn||0)+crossed;nextActor.pendingFormationRecovery=Number(nextActor.pendingFormationRecovery||0)+(plan.recovery/plan.path.length)*crossed;logs.push(`${nextActor.name} uses Gust Step: ${crossed} band(s), no ordinary Formation Shift recovery.`);
  } else if(action.effect==='charted-earth-wall'){
    nextChartedBattlefield = placeChartedEarthWall(state,nextActor,action,action.chartedCenter).chartedBattlefield;
    logs.push(`${nextActor.name} raises Earth Wall at ${chartedTileLabel(action.chartedCenter)} with ${tilePlan.wallIntegrity} HP.`);
  } else if(action.effect==='band-wall'){const wall=createBandWall(nextWalls,nextActor,action,state);logs.push(`${nextActor.name} creates ${wallName(wall)} in ${wall.band}: ${wall.integrity} shared integrity.`);
  } else if(action.effect==='earth-restraint'){
    for(const id of bandIds||[nextTarget.id]){
      const recipient=nextCombatants.find(member=>member.id===id);
      if(!recipient)continue;
      const diversion=divertToClone(recipient,action,Math.random,nextActor);
      Object.assign(recipient,diversion.target);
      if(diversion.diverted)logs.push(`${recipient.name}'s clone diverts ${action.label}.`);
      else{
        if(diversion.clearedByArea)logs.push(`${action.label} disperses ${recipient.name}'s clone.`);
        applyEarthRestraint(nextActor,recipient,action,logs);
      }
    }
  } else if(action.effect==='anchored-ground'){
    applyAnchoredGround({...state,combatants:nextCombatants},nextActor,action,logs);
  } else if(action.effect==='stone-armor'){
    const shell=stoneArmorProfile(nextActor);
    Object.assign(nextActor,applyCondition(nextActor,'stone-armor','earth',shell));
    logs.push(`${nextActor.name} uses Stone Armor: ${shell.integrity} integrity, ${Math.round(shell.power*100)}% physical damage reduction.`);
  } else if(action.effect==='storage-draw'){Object.assign(nextActor,drawStoredWeapon(nextActor,storageDrawSelection(nextActor,action)));logs.push(`${nextActor.name} draws and equips the stored weapon; the empty scroll is retained.`);
  } else if(action.effect==='fan-screen'){placeFanScreen(nextActor,action.committedFanScreen||fanScreenChoice(nextActor,nextTarget));logs.push(`${nextActor.name} creates Wind Screen in ${nextActor.fanScreen.band} for 2 subsequent own turns.`);
  } else if(action.effect==='wind-deflection'){Object.assign(nextTarget,applyCondition(nextTarget,'deflection-current','wind',{turns:2,band:nextActor.formationBand||'Front',strength:deflectionStrength(nextActor)}));logs.push(`${nextActor.name} prepares Deflection Current around ${nextTarget.name}.`);
  } else if(action.effect==='wind-screen'){for(const id of bandIds){const recipient=nextCombatants.find(a=>a.id===id);Object.assign(recipient,applyCondition(recipient,'crosswind-screen','wind',{turns:2,power:15}));logs.push(`${recipient.name} gains Crosswind Screen for two target turns.`);}
  } else if(action.effect==='chakra-guard'){
    Object.assign(nextActor,applyCondition(nextActor,'chakra-guard','chakra',{...sealMetadata(nextActor,action),turns:1,integrity:chakraGuardValue(nextActor),armedAt:Number(nextActor.conditionTurn||0)}));logs.push(`${nextActor.name} arms Chakra Guard: ${chakraGuardValue(nextActor)} damage protection until next own turn.`);
  } else if(action.effect==='chakra-barrier'){
    for(const id of bandIds||[nextTarget.id]){const recipient=nextCombatants.find(a=>a.id===id);Object.assign(recipient,applyCondition(recipient,'barrier','chakra',{turns:2,...sealMetadata(nextActor,action),integrity:Math.round(action.barrierValue*suppressedOutput(nextActor)),damageOnly:true}));logs.push(`${recipient.name} receives ${action.label}: ${recipient.conditions.barrier.integrity} Barrier for ${recipient.conditions.barrier.remaining} recipient turns.`);}
  } else if(action.effect==='toxin-coat'){
    const recipient=nextTarget||nextActor;Object.assign(recipient,prepareCoating(recipient,action,nextActor));logs.push(`${nextActor.name} prepares ${action.label} on ${recipient.name}: ${action.committedCarrier||chosenToxinCarrier(recipient)}.`);
  } else if(action.effect==='toxin-assess'){
    Object.assign(nextTarget,assessToxin(nextTarget,nextActor));const snapshot=nextTarget.toxinAssessments[nextActor.side];
    logs.push(`${nextTarget.name}: ${snapshot.remainingTicks?`Poison ${snapshot.tier}, ${snapshot.remainingTicks} ticks left; linked riders: ${snapshot.riders.map(r=>`${r.id} ${r.power}, ${r.remaining} turns`).join(', ')||'none'}${snapshot.suppressed?' (suppressed)':''}`:'no current Poison'}. Assessment is a snapshot.`);
  } else if(action.effect==='toxin-suppress'){
    Object.assign(nextTarget,applyCondition(nextTarget,'toxin-suppression','medical',{turns:2,poisonRevision:nextTarget.conditions.poison.revision}));logs.push(`${nextTarget.name}'s existing Poison and linked riders pause for two target turns.`);
  } else if(action.effect==='toxin-antidote'){
    for(const id of bandIds){const recipient=nextCombatants.find(a=>a.id===id);Object.assign(recipient,antitoxinTreatment(recipient));logs.push(`${recipient.name} receives Antitoxin: ordinary Poison and linked riders removed; protection for two target turns.`);}
  } else if(isAdvancedGenjutsu(action)){
    for(const id of bandIds||[nextTarget.id]){
      const recipient=nextCombatants.find(a=>a.id===id);
      if(!genjutsuTargetEligible(nextActor,recipient))continue;
      const preparation=action.id==='shattered-focus'?focusPreparation(state,recipient):null;
      const diversion=preparation||action.canonicalGenjutsu&&action.bandTargets
        ?{target:recipient}:divertToDecoy(recipient,action,nextActor);
      Object.assign(recipient,diversion.target);
      if(diversion.diverted){logs.push(`${action.label} targets ${recipient.name}'s ${diversion.phantom?'Phantom Double':'clone'}; the illusion has no effect.`);continue;}
      if(diversion.clearedByArea)logs.push(`${action.label} disperses ${recipient.name}'s clone.`);
      const chance=preparation?focusInterruptChance(nextActor,recipient,preparation,exposurePenalty(recipient,action)):
        action.id==='false-footing'&&(recipient.airborne||recipient.grounded===false)?0:debuffChance(nextActor,recipient,action);
      const roll=Math.random()*100;
      Object.assign(recipient,recordIllusionExposure(recipient,action));
      if(roll>=chance){
        if(chance>0&&nextActor.side==='enemy')recordCombatAttribute(state,recipient,'Resolve');
        if(chance>0&&preparation?.kind==='cast')Object.assign(recipient,recordHeldMissionCast(state,recipient,nextActor));
        logs.push(`${recipient.name} resists ${action.label}${preparation?' and holds their preparation':''}.`);
        continue;
      }
      Object.assign(recipient,applyIllusionPackage(recipient,nextActor,action,chance-roll));
      if(preparation)focusInterrupt={id:recipient.id,preparation};
      const delayPoints=action.id==='looping-corridor'||action.id==='fear-echo'&&chance-roll>=25?10:
        action.instantDelay||(chance-roll>=25?action.highMarginDelay:0);
      const delay=applyInstantDelay(nextGauge,recipient,delayPoints,meterSpeed(recipient));
      logs.push(`${nextActor.name} uses ${action.label} on ${recipient.name}: ${preparation?'interruption succeeds and focus is weakened':'illusion succeeds'}${delay?` · Delay ${delay}`:''}.`);
    }
  } else if(clinicalPlan){
    if(clinicalPlan.kind==='closure'){
      nextTarget.hp+=clinicalPlan.healing;
      creditChakraHealing(nextTarget, clinicalPlan.healing);
      nextTarget.woundClosureHealed=(Number(nextTarget.woundClosureHealed)||0)+clinicalPlan.healing;
      if(clinicalPlan.closeBleed)Object.assign(nextTarget,removeCondition(nextTarget,'bleed'));
    }else if(clinicalPlan.kind==='pain'){
      Object.assign(nextTarget,applyCondition(nextTarget,'injury-pain-suppression','medical',{turns:clinicalPlan.turns,power:clinicalPlan.power}));
    }else{
      Object.assign(nextTarget,applyCondition(nextTarget,'bleed-treatment','medical',{turns:clinicalPlan.turns,lossAfter:clinicalPlan.lossAfter,bleedRevision:clinicalPlan.bleedRevision}));
      const old=nextTarget.bleedTreatmentUsed;
      nextTarget.bleedTreatmentUsed={...(old?.revision===clinicalPlan.bleedRevision?old:{}),revision:clinicalPlan.bleedRevision,[clinicalPlan.kind]:true};
    }
    logs.push(`${nextActor.name} uses ${action.label} on ${nextTarget.name}: ${clinicalPlan.label}.`);
  } else if(action.effect==='medical-extraction'){
    const plan=medicalExtractionPlan(nextActor,nextTarget,state);
    for(const participant of [nextActor,nextTarget]){
      participant.formationBand=plan.to;
      participant.formationShiftBandsThisTurn=Number(participant.formationShiftBandsThisTurn||0)+1;
    }
    logs.push(`${nextActor.name} uses Field Extraction: both move ${plan.from} → ${plan.to}; no added Formation Shift recovery, healing or stabilization.`);
  } else if(action.medicalDiagnostic) {
    const report=diagnosePatient(nextActor,nextTarget,move=>supportTargetValid(nextActor,nextTarget,move,state),illusionStat(nextActor,'Perception'));
    nextTarget.medicalDiagnosis={...nextTarget.medicalDiagnosis,[nextActor.side]:report};
    logs.push(`${nextActor.name} examines ${nextTarget.name}. The patient panel records the findings.`);
  } else if(action.effect==='medical-regenerate'){
    const amount=medicalHealing(nextActor,nextTarget,action),healed=Math.min(amount,nextTarget.maxHp-nextTarget.hp);
    nextTarget.hp+=healed;
    creditChakraHealing(nextTarget, healed);
    Object.assign(nextTarget,applyCondition(nextTarget,'regeneration','medical',{turns:3,startTick:true,heal:Math.floor(amount*.2)}));
    logs.push(`${nextActor.name} uses ${action.label} on ${nextTarget.name}: ${healed} HP restored; Regeneration for three turn starts.`);
  } else if(['medical-party-heal','medical-party-buff','toxin-coat','toxin-assess','toxin-suppress','toxin-antidote','puppet-shelter','puppet-fortress','chakra-guard','chakra-barrier','wind-screen','wind-deflection','fan-screen'].includes(action.effect)){
    for(const recipient of nextCombatants.filter(a=>a.side===nextActor.side&&a.hp>0&&a.kind!=='puppet')){
      if(action.effect==='medical-party-heal'){
        const healed=Math.min(medicalHealing(nextActor,recipient,action),recipient.maxHp-recipient.hp);
        recipient.hp+=healed;
        creditChakraHealing(recipient, healed);
        logs.push(`${recipient.name} recovers ${healed} HP from ${action.label}.`);
      }
      else{Object.assign(recipient,applyCondition(applyCondition(recipient,'damage-up','medical',{power:.1,turns:2}),'speed-up','medical',{power:.15,turns:2}));logs.push(`${recipient.name} gains Battle Stimulant: Damage +10%, Speed +15%.`);}
    }
  } else if(action.effect==='medical-triage'){
    const band=nextTarget.formationBand||'Front';
    logs.push(`${nextActor.name} uses Triage Pulse on the allied ${band} band.`);
    for(const recipient of nextCombatants.filter(a=>a.side===nextActor.side&&a.hp>0&&a.kind!=='puppet'&&(a.formationBand||'Front')===band)){
      const healed=Math.min(medicalHealing(nextActor,recipient,action),recipient.maxHp-recipient.hp);
      recipient.hp+=healed;
      creditChakraHealing(recipient, healed);
      logs.push(`${recipient.name} recovers ${healed} HP.`);
    }
  } else if(action.effect==='sanctuary-ward'){placeSanctuary(nextActor,action);logs.push(`${nextActor.name} shelters ${nextActor.sanctuaryWard.band} with one shared Barrier36.`);
  } else if(action.effect==='sanctuary-cocoon'){applyCocoon(nextActor,nextTarget,state);logs.push(`${nextTarget.name} is stabilized at0HP with Barrier18; no revival.`);
  } else if(action.effect==='medical-stabilize'){
    nextTarget.emergencyStabilizationUsed=true;
    nextTarget.emergencyStabilizationUntil=Number(state.gauge?.clock||0)+300/meterSpeed(nextTarget);
    logs.push(`${nextActor.name} uses Emergency Stabilization on ${nextTarget.name}: remains incapacitated at 0 HP; stabilization protection recorded for three nominal target turns. Existing injuries remain.`);
  } else if(action.effect==='medical-tempo'){
    if(nextGauge){if(nextTarget.id===nextActor.id)nextGauge.readyAt[nextTarget.id]=Math.max(Number(state.gauge?.clock||0),Number(nextGauge.readyAt[nextTarget.id]||0)-action.advancePoints/meterSpeed(nextTarget));else applyInstantAdvance(nextGauge,nextTarget,action.advancePoints,meterSpeed(nextTarget),Math.max(Number(state.gauge?.clock||0),Number(state.gauge?.readyAt?.[actor.id]||0)));}
    logs.push(`${nextActor.name} uses ${action.label} on ${nextTarget.name}: gauge advances up to ${action.advancePoints}% within the shared cap and current-time floor.`);
  } else if(action.effect==='medical-purify'){
    Object.assign(nextTarget,cureCondition(cureCondition(nextTarget,'poison'),'burn'));
    logs.push(`${nextActor.name} uses Purifying Pulse on ${nextTarget.name}: Poison and Burn removed.`);
  } else if(action.effect==='medical-stimulant'){
    Object.assign(nextTarget,applyCondition(applyCondition(nextTarget,'damage-up','support',{power:.15,turns:2}),'speed-up','support',{power:.2,turns:2}));
    logs.push(`${nextActor.name} uses Combat Stimulant on ${nextTarget.name}: Damage +15%, Speed +20% for two own turns.`);
  } else if(isSummonSupport(action)){
    const plan=supportPlan(nextActor,nextTarget,action,state);
    if(action.effect==='hunt-order')for(const id of bandIds){const recipient=nextCombatants.find(a=>a.id===id);Object.assign(recipient,applyCondition(recipient,'hunt-order','summon',{turns:1}));}
    if(action.effect==='pack-guard'){nextActor.packGuard={active:true,serial:Number(nextActor.conditionTurn||0)};for(const id of bandIds){const recipient=nextCombatants.find(a=>a.id===id);Object.assign(recipient,applyCondition(recipient,'protect','pack-guard',{turns:1,protectorId:nextActor.id}));}}
    if(action.effect==='commanded-strike')for(const id of bandIds){const recipient=nextCombatants.find(a=>a.id===id);Object.assign(recipient,applyCondition(recipient,'commanded-strike','summon',{turns:1}));}
    if(action.effect==='brace-command'){nextTarget.guarding=true;nextTarget.guardSource='guard';nextTarget.braceCommandGuard=true;nextTarget.braceCommandSerial=Number(nextTarget.braceCommandSerial||0)+1;nextTarget.relationshipCover=null;}
    if(action.colonySupport&&action.bandTargets){for(const id of bandIds){const recipient=nextCombatants.find(a=>a.id===id);if(supportPlan(nextActor,recipient,action,state)){applyColony(nextActor,recipient,action);logs.push(`${action.label}: ${recipient.name} receives ${action.effect==='summon-purify'?'one eligible cleanse':'a support sluglet'}.`);}}}
    if(!action.colonySupport&&action.effect==='summon-regeneration')Object.assign(nextTarget,applyCondition(nextTarget,'regeneration','summon',{turns:2,tier:1,heal:Math.round(4*suppressedOutput(nextActor))}));
    if(!action.colonySupport&&action.effect==='summon-barrier')Object.assign(nextTarget,applyCondition(nextTarget,'barrier','summon',{...sealMetadata(nextActor,action),turns:2,integrity:Math.round(18*suppressedOutput(nextActor)),damageOnly:true}));
    if(action.effect==='summon-purify'&&!action.bandTargets)Object.assign(nextTarget,cureCondition(nextTarget,purifiable(nextTarget,action.purifyMaxTier||2)));
    if(action.effect==='loyal-rush'){
      nextActor.formationBand=plan.band;
      if(plan.moved)nextActor.formationShiftBandsThisTurn=Number(nextActor.formationShiftBandsThisTurn||0)+1;
      if(plan.protect)Object.assign(nextTarget,applyCondition(nextTarget,'protect','loyal-rush',{turns:1,protectorId:nextActor.id,sameBand:true,damageOnly:true,interceptsControl:false,expireAtOwnTurnStart:true}));
    }
    logs.push(`${nextActor.name} uses ${action.label} on ${nextTarget.name}: ${supportSummary(actor,target,action)}.`);
  } else if(action.effect==='formation-shift-ally'){
    const bands=['Front','Mid','Back'],current=nextTarget.formationBand||'Front',index=bands.indexOf(current),delta=action.shiftDirection==='Front'?-1:1,destination=bands[index+delta];
    if(destination){nextTarget.formationBand=destination;logs.push(`${nextActor.name} uses ${action.label} to move ${nextTarget.name} ${current} → ${destination} with no Formation Shift recovery.`);}
  } else if(action.effect==='cleanse-one'){Object.assign(nextTarget,cureCondition(nextTarget,action.cure));logs.push(`${nextActor.name} uses ${action.label} on ${nextTarget.name}.`);
  } else if(action.effect==='mark-prey'){for(const id of bandIds||[nextTarget.id]){const recipient=nextCombatants.find(a=>a.id===id);Object.assign(recipient,applyCondition(recipient,'mark-prey','tracking',{turns:2,markerSide:nextActor.side,markerId:nextActor.id}));logs.push(`${nextActor.name} uses ${action.label} on ${recipient.name}.`);}
  } else if(action.effect==='transformation'){const prepared=prepareDisguise(state,actor,action.disguiseChoice||disguiseChoice(state,actor));nextActor.disguise=prepared.prepared;const observer=nextCombatants.find(a=>a.id===prepared.observer.id);observer.disguiseRecognition={...observer.disguiseRecognition,[prepared.key]:Math.min(3,Number(observer.disguiseRecognition?.[prepared.key]||0)+1)};logs.push(`${nextActor.name} takes ${prepared.model.name}'s appearance. ${prepared.observer.name} ${prepared.fooled?'is fooled':'recognizes the disguise'}. ${prepared.mode==='ally'?'The disguised caster risks taking the model ally’s next direct hit.':'The fooled observer hesitates when attacking the caster.'}`);
  } else if(action.effect==='clone'){
    applyClonePlan(nextCombatants,nextActor,committedDecoys);
    logs.push(`${nextActor.name} prepares Clone Technique: ${clonePlanLabel(committedDecoys)}.`);
  } else if(action.effect==='clearing-gust'){clearSmokeField({combatants:nextCombatants},nextTarget);if(['smoke','dust'].includes(nextTarget.conditions?.['accuracy-down']?.sourceTag)&&!['illusion','injury'].includes(nextTarget.conditions?.['accuracy-down']?.source))Object.assign(nextTarget,removeCondition(nextTarget,'accuracy-down'));logs.push(`${nextActor.name} uses Clearing Gust on ${nextTarget.name}.`);
  } else if(action.effect==='quiet-footfall'){Object.assign(nextTarget,applyCondition(nextTarget,'veiled-target','footwork',{power:10,turns:2,casterId:actor.id,casterName:actor.name}));logs.push(`${nextActor.name} uses Quiet Footfall on ${nextTarget.name}.`);
  } else if(action.effect==='call-opening'){Object.assign(nextTarget,applyCondition(nextTarget,'called-opening','teamwork',{turns:2,callerId:actor.id,callerSide:actor.side}));logs.push(`${nextActor.name} uses Call the Opening on ${nextTarget.name}.`);
  } else if(action.effect==='rinse'){Object.assign(nextTarget,applyCondition(cureCondition(nextTarget,'burn'),'wet','water'));logs.push(`${nextActor.name} uses Rinsing Stream on ${nextTarget.name}: Burn removed; Wet for three recipient turns. The next Lightning hit deals 20% more damage and consumes Wet.`);
  } else if(action.effect==='buff'){const recipient=nextTarget||nextActor;if(action.id==='anchored-step'&&canCure(recipient,'off-balance')&&recipient.conditions['off-balance'].source==='physical')Object.assign(recipient,cureCondition(recipient,'off-balance'));Object.assign(recipient,applyCondition(recipient,action.buff.id,'support',action.buff));logs.push(`${nextActor.name} uses ${action.label} on ${recipient.name}.`);
  } else if(action.effect==='wake'){Object.assign(nextTarget,removeCondition(nextTarget,'sleep',true));logs.push(`${nextActor.name} wakes ${nextTarget.name}.`);
  } else if(action.effect==='release'){
    const released=attemptGenjutsuRelease(nextActor,nextTarget,Math.random,action);
    Object.assign(nextTarget,released.target);
    const labels=released.ids.map(id=>CONDITIONS[id]?.label||id).join(' and ');
    const result=released.result==='full'?`removes ${labels}`:released.result==='partial'?`weakens ${labels}`:'fails to break the illusion';
    logs.push(`${nextActor.name}'s ${action.label} ${result}.`);
  } else if(action.effect==='cure'&&action.targetType==='ally'){Object.assign(nextTarget,cureCondition(nextTarget,action.cure));logs.push(`${nextActor.name} uses ${action.label} on ${nextTarget.name}.`);
  } else if(action.effect==='heal'&&action.targetType==='ally'){
    const output=medicalHealing(nextActor,nextTarget,action);
    const palm=action.medicalPrecisionHeal?mysticalPalmPlan(nextTarget,output):null;
    const healed=palm?palm.heal:Math.min(output,nextTarget.maxHp-nextTarget.hp);
    if(palm){
      settleMysticalPalm(nextTarget,palm);
      if(palm.shortensBleed)logs.push(`${nextTarget.name}'s Bleed is shortened by one turn.`);
    } else nextTarget.hp+=healed;
    creditChakraHealing(nextTarget, healed);
    const cure=action.medicalCleanseOne?.find(id=>canCure(nextTarget,id)&&nextTarget.conditions[id].source==='physical');
    if(cure)Object.assign(nextTarget,cureCondition(nextTarget,cure));
    logs.push(`${nextActor.name} uses ${action.label} on ${nextTarget.name}.`,`${nextTarget.name} recovers ${healed} HP.`);
  } else if (action.targetType === 'self' && resolveSelfAction(nextActor, action, logs, impulse)) {
    // handled above
  } else if(tileTargets&&!tileTargets.length) {
    logs.push(`${nextActor.name} uses ${action.label} on the marked tiles.`);
  } else if(nextActor.hp>0&&(!action.landingCrash||formationBandOf(nextActor)==='Front')) {
    const attempt = beginAttackAttempt();
    const { attackActor, commandedBonus } = attempt;
    let pendingCoating = attempt.pendingCoating;
    const orderedTargets=tileTargets?.map(target=>target.id)||bandIds||fanIds||[nextTarget.id];
    const scales=enhancedChain
      ? Object.fromEntries(orderedTargets.map((id,i)=>[id,enhancedChain.retention[i]]))
      : action.chainTargets?chainScales(state,action,orderedTargets)
      : action.sharedTaijutsuBudget?Object.fromEntries(orderedTargets.map(id=>[id,1/(action.committedTargetIds?.length||orderedTargets.length)])):{};
    let chainConnected=true,previousChainTarget=null;
    action={...action,relayAttempt:commitRelayAttempt(nextActor,orderedTargets.map(id=>nextCombatants.find(a=>a.id===id)).filter(Boolean),action,{deferCallouts:true})};
    const volleyRoot=action.phoenixVolley?action:null;
    for(const targetId of orderedTargets){
    if(volleyRoot)action=phoenixVolleyForTarget(volleyRoot,targetId);
    if(action.randomAttempts){action={...action,hitCount:shurikenAttempts(action.randomAttempts)};logs.push(`${action.label}: ${hitCount(action)} attempts for the selected target.`);}
    if(action.chainTargets&&!chainConnected)break;
    cleanPuppetEffects(nextCombatants);
    nextTarget=nextCombatants.find(a=>a.id===targetId);
    if(action.chainTargets&&previousChainTarget&&!adjacentChainLink(previousChainTarget,nextTarget))break;
    if(action.chainTargets)previousChainTarget=nextTarget;
    let routing=routeSummonPacket(nextCombatants,nextActor,nextTarget,action,logs);nextTarget=routing.target;
    const intended=nextTarget;nextTarget=disguiseRedirect(nextCombatants,nextActor,nextTarget,action);if(nextTarget!==intended)logs.push(`${nextActor.name} mistakes ${nextTarget.name} for ${intended.name}; the attack is redirected.`);
    if(action.id==='ricochet-throw'&&!ricochetPath(state,nextActor,nextTarget)){logs.push('The bank path cannot reach the redirected target.');continue;}
    if(elementalTargetReason(nextTarget,action)){logs.push(`${nextActor.name} uses ${action.label}, but the committed target is no longer valid.`);continue;}
    if(action.element==='Fire'&&reedIsletShallows({...state,chartedBattlefield:nextChartedBattlefield},nextTarget)){
      logs.push(`Standing water extinguishes ${nextActor.name}'s ${action.label} before it reaches ${nextTarget.name}.`);
      continue;
    }
    const delayBonusActive=action.timelineDelayBonusIfCondition?.id&&hasCondition(nextTarget,action.timelineDelayBonusIfCondition.id);
    action.relayAttempt.bonuses[nextTarget.id]=commitRelayCallout(nextActor,nextTarget,action);
    const tactical=consumeOpening(nextActor,nextTarget,action);tactical.damageMultiplier=Math.max(tactical.damageMultiplier,ambushProfile(nextActor,nextTarget,action).damage);
    const iaidoBonus=action.iaido&&hasCondition(nextTarget,'bleed');
    const prediction=predictionReady(nextTarget,action);
    const vaultGuard=vaultReady(nextTarget,action);
    const adaptiveGuard=adaptiveReady(nextTarget,action);
    const linkedBonus=linkedOpeningApplies(attackActor,nextTarget,action);
    const taijutsuSetup=canonicalTaijutsuSetup(attackActor,nextTarget,action);
    const taijutsuAccuracyLoss=canonicalTaijutsuAccuracyLoss(action,nextTarget,1);
    let chance = accuracyFor(attackActor, nextTarget, action,{...state,combatants:nextCombatants},enhancedChain);
    if(linkedBonus){Object.assign(nextTarget,removeCondition(nextTarget,'linked-opening'));logs.push(`${nextTarget.name}'s Linked Opening is spent.`);}
    const shed=spendShed(nextTarget,action,logs);let shedLanded=false;
    if(fanReactionReady(nextTarget,action)){nextTarget.cooldowns={...nextTarget.cooldowns,'deflecting-fan':2};logs.push(`${nextTarget.name} uses Deflecting Fan: this attack suffers −15 Accuracy.`);}
    if(vaultGuard)Object.assign(nextTarget,removeCondition(nextTarget,'vaulting-counter'));
    if(adaptiveGuard)nextTarget.adaptiveKunaiUsedTurn=Number(nextTarget.conditionTurn||0);
    consumeAdvance(nextTarget,action);
    Object.assign(nextTarget,spendFlickerEvasion(nextTarget,action));
    if(prediction)nextTarget.predictedCounter={...nextTarget.predictedCounter,uses:0};
    if(weaponOpeningApplies(attackActor,nextTarget,action))Object.assign(nextTarget,removeCondition(nextTarget,'weapon-opening'));
    if(falseOpeningBonus(attackActor,nextTarget,action))Object.assign(nextTarget,removeCondition(nextTarget,'false-opening'));
    if(coordinationOpeningApplies(attackActor,nextTarget,action)){Object.assign(nextTarget,removeCondition(nextTarget,'coordination-opening'));logs.push(`${nextTarget.name}'s Coordination Opening is spent.`);}
    if(calledOpeningApplies(attackActor,nextTarget,action)){Object.assign(nextTarget,removeCondition(nextTarget,'called-opening'));logs.push(`${nextTarget.name}’s called opening is spent.`);}
    if(dustMarkApplies(attackActor,nextTarget,action)){Object.assign(nextTarget,removeCondition(nextTarget,'dust-mark'));logs.push(`${nextTarget.name}’s dust mark is spent.`);}
    consumeDisguise(nextTarget,nextActor,action);
    nextActor.herbalIrritant = false;
    Object.assign(nextActor,consumeVeilAttempt(nextActor,nextTarget,action));
    if((nextActor.conditions?.['accuracy-up']?.projectileOnly||nextActor.conditions?.['accuracy-up']?.swordOnly)&&accuracyBuffApplies(nextActor,action))Object.assign(nextActor,removeCondition(nextActor,'accuracy-up'));
    let diversion=divertToDecoy(nextTarget,action,nextActor);Object.assign(nextTarget,diversion.target);if(diversion.clearedByArea)logs.push(`The area attack disperses ${nextTarget.name}'s clone.`);
    const sequenceRoot=action;let chainSetupLanded=false;
    let swordLanded=0,swordWound=0,rushLanded=0,rushDamage=0;
    let crossfireRead=false,hunterLanded=false,positiveSequenceDamage=false,sequenceLanded=diversion.diverted;const shelterSequence={};
    for(let strike=0;strike<hitCount(action);strike++){
    if(strike>0&&routing.sharedPackGuard){nextTarget=nextCombatants.find(a=>a.id===targetId);routing={target:nextTarget,markedGuard:false};chance=accuracyFor(attackActor,nextTarget,action,{...state,combatants:nextCombatants});diversion=divertToDecoy(nextTarget,action,nextActor);Object.assign(nextTarget,diversion.target);}
    if(sequenceRoot.chainSequence){if(strike>0&&!chainSetupLanded)break;action=chainStage(sequenceRoot,strike);}
    const originalProjectile=targetId===(action.originalTargetId||action.committedTargetIds?.[0]||orderedTargets[0])&&strike===0;
    action=projectilePacket(action,originalProjectile);
    if(action.projectileCopies&&!originalProjectile)pendingCoating=null;
    cleanPuppetEffects(nextCombatants);
    if(nextTarget.hp<=0||nextActor.hp<=0)break;
    if(strike===0)onChainLink?.(nextTarget);
    const threshold=Math.min(99,chance-strike*taijutsuAccuracyLoss+(sequenceRoot.chainSequence?action.accuracyBase-sequenceRoot.accuracyBase:0)+(adaptiveGuard&&strike>0?10:0)+(action.crossfire&&strike===1&&crossfireRead?10:0));
    const guaranteedAreaHit=action.tagBlastPacket||action.chakraShockwave;
    const roll=diversion.diverted||guaranteedAreaHit?null:Math.random()*100;
    const hit=!diversion.diverted&&(guaranteedAreaHit||roll<threshold);
    if(diversion.diverted){if(action.chainTargets)chainConnected=false;logs.push(`${nextActor.name} uses ${action.label} on ${nextTarget.name}'s ${diversion.phantom?'Phantom Double':'clone'}. The decoy vanishes; the real ninja takes no damage or on-hit effects.`);
      if(action.canonicalGuardBreaker)guardBreakerPunished=true;
      canonicalTaijutsuMiss({actor:nextActor,action,logs});
      enhancedChain?.record({id:nextTarget.id,outcome:'clone'});
    } else if (!hit) {
      if(action.canonicalGuardBreaker)guardBreakerPunished=true;
      if(action.chainTargets)chainConnected=false;
      enhancedChain?.record({id:nextTarget.id,outcome:'miss'});
      if(sequenceRoot.canonicalTaijutsu!=='rush-combo')logs.push(`${nextActor.name} uses ${action.label} on ${nextTarget.name}, but the attack misses.`);
      canonicalTaijutsuMiss({actor:nextActor,action,logs});
      const staffCountered=replyWithStaff(nextTarget,nextActor,action,vaultGuard&&strike===0);
      const kunaiCountered=staffCountered||replyWithKunai(nextTarget,nextActor,action,adaptiveGuard&&strike===0);
      const counter=!kunaiCountered&&!prediction&&!action.noReactions&&riposteAction({...state,combatants:nextCombatants},nextTarget,nextActor,action);
      if(counter){
        spendReaction(nextTarget,'roku-staff-riposte',2);logs.push(`${nextTarget.name} triggers Staff Riposte.`);
        const reply=resolveAction({...state,chartedBattlefield:nextChartedBattlefield,bandWalls:nextWalls,combatants:nextCombatants,log:[],order:state.order},nextTarget.id,counter.id,nextActor.id,false,counter);
        mergeReplyTerrain(reply);for(const updated of reply.combatants){const existing=nextCombatants.find(a=>a.id===updated.id);if(existing)Object.assign(existing,updated);}logs.push(...reply.log);
      }
    } else {
      sequenceLanded=true;
      let deflectionMultiplier=1;
      let parried=false,taijutsuParryReply=null;
      let counterstepReducedDamage = false;
      if(swordDeflectionEligible(nextTarget,action)){
        const reaction=resolveSwordDeflection(attackActor,nextTarget,action,Math.random());
        Object.assign(nextTarget,reaction.target);deflectionMultiplier*=reaction.multiplier;
        logs.push(`${nextTarget.name}'s Deflecting Guard ${reaction.success?'succeeds':'fails'}.`);
        if(reaction.success){
          parried=true;
          const reply=strike===0?guardCounterFor(nextTarget,action,{parried}):null;
          if(deflectionMultiplier>0&&reply)taijutsuParryReply=reply;
          else if(!replyWithTaijutsu(nextTarget,nextActor,reply))replyWithKunai(nextTarget,nextActor,action,false);
        }
        if(!deflectionMultiplier)continue;
      }
      if(!action.noReactions&&deflectionEligible(nextTarget,action)){const reaction=resolveDeflection(attackActor,nextTarget,action,Math.random());Object.assign(nextTarget,reaction.target);deflectionMultiplier=reaction.multiplier;logs.push(`${nextTarget.name}'s Deflection Current: ${reaction.result}.`);if(!deflectionMultiplier){replyWithKunai(nextTarget,nextActor,action,false);if(action.chainTargets)chainConnected=false;break;}}
      if(action.crossfire&&strike===0)crossfireRead=true;
      const critical=rollCritical(action,tactical.criticalBonus);
      const cleaveGuard=action.cleaveGuard&&hasOrdinaryGuard(nextTarget);
      const wasWet=hasCondition(nextTarget,'wet');
      if(kunaiDeflectionEligible(nextTarget,action)){
        const reaction=resolveKunaiDeflection(attackActor,nextTarget,action,Math.random());
        Object.assign(nextTarget,reaction.target);deflectionMultiplier*=reaction.multiplier;
        logs.push(`${nextTarget.name}'s Deflecting Kunai ${reaction.success?'succeeds: physical damage halved':'fails'}.`);
        if(reaction.success&&!parried){
          parried=true;
          taijutsuParryReply=strike===0?guardCounterFor(nextTarget,action,{parried}):null;
          if(!taijutsuParryReply)replyWithKunai(nextTarget,nextActor,action,false);
        }
      }
      if(action.canonicalGuardBreaker&&parried)guardBreakerPunished=true;
      if(nextActor.hp<=0)break;
      const anatomicalRead=action.medicalPrecisionStrike&&threshold-roll>=SCALPEL_MARGIN?anatomicalAccess(attackActor,nextTarget,{
        guarded:nextTarget.guarding,mitigation:defenseReduction(nextTarget,action),perception:illusionStat(attackActor,'Perception')
      }):null;
      const ordinaryGuard=hasOrdinaryGuard(nextTarget)&&!nextTarget.relationshipCover&&action.id!=='guard-break'&&
        !action.bypassOrdinaryGuard&&Number(action.ordinaryMitigationIgnore||0)<1;
      const measureGuard = !!vitalityTargets && ordinaryGuard && nextTarget.side === 'ally' &&
        nextTarget.guardSource === 'guard' && nextTarget.deliberateGuard === true && !nextTarget.braceCommandGuard &&
        action.basePower > 0 && !action.bypassGuard && !action.tags?.includes('Bypass Guard') &&
        !action.environmental && !action.damageOverTime && !action.counterattack;
      let guardReducedDamage = false;
      const output = enhancedChain
        ? thunderCurrentOutput(attackActor, action, enhancedChain.coordination)
        : attackValue(attackActor, action);
      let damage = output * deflectionMultiplier * (scales[targetId]??1) / hitCount(action) * (0.88 + Math.random() * 0.24) * (taijutsuSetup?.damage||1);
      if (attackActor.weakened > 0) {
        damage *= 0.7;
        nextActor.weakened = 0;
        nextActor.weakenedLabel = null;
      }
      const physical=['taijutsu','weapon'].includes(action.formula);
      const opening=action.basePower>0&&physical&&hasCondition(nextTarget,'off-balance');
      const migrated=sharedComponentPacket(action);
      let relation = action.element?elementRelation(action.element,nextTarget.elementBarrier?.element):null;
      let precriticalDamage=damage*tactical.damageMultiplier,escape;
      if(migrated){
        const rolledBudget=componentPacketBudget(state,attackActor,nextTarget,action,damage*tactical.damageMultiplier*critical,{linked:linkedBonus,commanded:commandedBonus});
        const budget = Math.min(rolledBudget, action.packetBudgetLimit ?? Infinity);
        const packet=resolveElementalPacket({...state,combatants:nextCombatants,bandWalls:nextWalls},nextTarget,action,budget,logs,{applyHP:false,critical:critical>1,mitigation:puppetPhysicalReduction(nextTarget,action),damageTaken:componentPersonalFactor(nextTarget,action,relation,opening)*(routing.markedGuard||1),measureGuard});
        damage=packet.damage;escape={escaped:!!packet.substituted};
        guardReducedDamage=packet.guardReducedDamage===true;
        if(action.element==='Fire'&&!packet.substituted&&budget>0)for(const f of oilAt(oilFields,nextTarget))spentOil.add(f.id);
      }else{
      damage*=Math.max(opening?(action.id==='driving-strike'?1.2:1.15):1,1+defenseVulnerability(nextTarget,action))-Math.max(defenseReduction(nextTarget,action),puppetPhysicalReduction(nextTarget,action));
      damage*=wetMultiplier(nextTarget,action);
      const bleedActors=critical>1?structuredClone(nextCombatants):null,bleedTarget=bleedActors?.find(a=>a.id===nextTarget.id),bleedWalls=critical>1?structuredClone(nextWalls):null;
      precriticalDamage=damage*tactical.damageMultiplier;
      damage*=critical*tactical.damageMultiplier;
      const activeWall=wallFor(nextWalls,nextTarget,action,wallClock(state));
      let beforeGuard=measureGuard&&!activeWall?damage:null;
      if(!activeWall)damage=guardDamage(nextTarget,action,damage);

      relation = null;
      if (action.element) {
        relation = elementRelation(action.element, nextTarget.elementBarrier?.element);
        const elementalFactor=elementMultiplier(relation)===1?1:elementMultiplier(relation)/wetMultiplier(nextTarget,action);
        damage *= elementalFactor;
        if(beforeGuard!==null)beforeGuard*=elementalFactor;

      }

      if(critical>1){
       if(!activeWall)precriticalDamage=guardDamage(bleedTarget,action,precriticalDamage);
       if(action.element)precriticalDamage*=elementMultiplier(relation)===1?1:elementMultiplier(relation)/wetMultiplier(bleedTarget,action);
       precriticalDamage=action.basePower>0?Math.max(1,Math.round(precriticalDamage)):0;
       if(activeWall)precriticalDamage=Math.max(0,Math.round(guardDamage(bleedTarget,action,absorbBandWall(bleedWalls,bleedTarget,action,precriticalDamage,wallClock(state),[]))));
       precriticalDamage=absorbSummonBarrier(bleedTarget,precriticalDamage,[],{...state,combatants:bleedActors},action);precriticalDamage=Math.round(precriticalDamage*dampeningFactor({combatants:nextCombatants},bleedTarget,action));
       if(routing.markedGuard&&nextTarget.id===routing.target.id)precriticalDamage=Math.round(precriticalDamage*routing.markedGuard);
       precriticalDamage=painSuppressionDamage(bleedTarget,precriticalDamage);
       precriticalDamage=shelterDamage(bleedActors,bleedTarget,action,precriticalDamage,[],routing.target.id!==targetId,structuredClone(shelterSequence));
      }
      damage = action.basePower>0?Math.max(1, Math.round(damage)):0;
      if(activeWall){
        const spill=absorbBandWall(nextWalls,nextTarget,action,damage,wallClock(state),logs);
        damage=Math.max(0,Math.round(guardDamage(nextTarget,action,spill)));
        if(measureGuard)guardReducedDamage=damage<Math.round(spill);
      }else if(beforeGuard!==null)guardReducedDamage=damage<Math.max(1,Math.round(beforeGuard));
      escape=substituteHit(nextTarget,action,damage,{critical:critical>1});Object.assign(nextTarget,escape.target);

      }
      if(!escape.escaped)shedLanded=true;
      if(escape.escaped){if(action.canonicalGuardBreaker)guardBreakerPunished=true;if(action.chainTargets)chainConnected=false;logs.push(`${nextTarget.name}'s Substitution cancels ${damage} damage and the hit's effects.`);canonicalTaijutsuMiss({actor:nextActor,action,logs});damage=0;}else{
      const step=strike===0&&!parried&&damage>0&&counterActorReady(nextTarget)?resolveCounterstep({attacker:attackActor,defender:nextTarget,action}):null;
      if(step?.attempted){
        Object.assign(nextTarget,step.defender);
        if(step.counter){
          const reducedDamage = Math.ceil(damage * step.multiplier);
          counterstepReducedDamage = reducedDamage < damage;
          damage = reducedDamage;
          precriticalDamage=Math.ceil(precriticalDamage*step.multiplier);
          if(action.canonicalGuardBreaker)guardBreakerPunished=true;
        }
        logs.push(step.counter?`${nextTarget.name} sidesteps with Counterstep and halves the incoming damage.`:`${nextTarget.name}'s Counterstep fails.`);
      }
      if(action.element){
        if (relation === 'advantage') logs.push(`The ${action.element} nature matchup amplifies the hit.`);
        if (relation === 'resisted') logs.push(`${nextTarget.name}'s nature resists part of the ${action.element} technique.`);
        if (nextActor.side === 'ally' && nextTarget.side === 'enemy') {
          nextElementReads = recordElementRead(nextElementReads, nextTarget, action, relation);
        }
      }
      if(opening){nextTarget.conditions={...nextTarget.conditions};delete nextTarget.conditions['off-balance'];}
      if(!migrated&&nextTarget.guarding&&damage>0){
       if((action.id==='guard-break'||action.bypassOrdinaryGuard)&&hasOrdinaryGuard(nextTarget))logs.push(`${nextTarget.name}'s ordinary Guard is broken.`);
       if(nextTarget.relationshipCover){nextTarget.coverResolvedSaved=(action.id==='guard-break'||action.bypassOrdinaryGuard)&&(!nextTarget.guardSource||nextTarget.guardSource==='guard')?0:Math.max(0,Math.round(damage*(.5/Math.max(.3,Math.min(.5,Number(nextTarget.relationshipCover.multiplier||.5)))))-damage);nextTarget.coverResolvedCount=Number(nextTarget.coverResolvedCount||0)+1;nextTarget.relationshipCover=null;}
       nextTarget.guarding=false;nextTarget.guardSource=null;
       logs.push(`${nextTarget.name}'s prepared defense is spent on the hit.`);
      }
      const contactLanded=damage>0;
      if(!migrated){
      if(contactLanded)canonicalTaijutsuDisruptDefense({actor:attackActor,target:nextTarget,action,logs});
      damage=absorbSummonBarrier(nextTarget,damage,logs,{...state,combatants:nextCombatants},action);damage=Math.round(damage*dampeningFactor({combatants:nextCombatants},nextTarget,action));
      if(routing.markedGuard&&nextTarget.id===routing.target.id)damage=Math.round(damage*routing.markedGuard);
      damage=painSuppressionDamage(nextTarget,damage,{consume:true});
      damage=shelterDamage(nextCombatants,nextTarget,action,damage,logs,routing.target.id!==targetId,shelterSequence);
      const windBonus=windAmplification(attackActor,action);if(windBonus){damage=Math.round(damage*(1+windBonus));if(critical>1)precriticalDamage=Math.round(precriticalDamage*(1+windBonus));}
      if(action.element==='Fire'&&action.basePower>0){const oils=oilAt(oilFields,nextTarget);if(oils.length){damage=Math.round(damage*1.15);if(critical>1)precriticalDamage=Math.round(precriticalDamage*1.15);for(const f of oils)spentOil.add(f.id);}}
      if(linkedBonus){damage=Math.round(damage*1.15);if(critical>1)precriticalDamage=Math.round(precriticalDamage*1.15);}
      if(commandedBonus){damage=Math.round(damage*1.1);if(critical>1)precriticalDamage=Math.round(precriticalDamage*1.1);}
      if(action.crushingCoil&&isBound(nextTarget))damage=Math.round(damage*1.25);
      if(action.finalDamageBonus){damage=Math.round(damage*(1+action.finalDamageBonus));if(critical>1)precriticalDamage=Math.round(precriticalDamage*(1+action.finalDamageBonus));}
      }else damage=shelterDamage(nextCombatants,nextTarget,action,damage,logs,routing.target.id!==targetId,shelterSequence);
      if(sequenceRoot.chainSequence&&strike===0)chainSetupLanded=true;
      if(iaidoBonus)damage=Math.round(damage*1.15);
      hunterLanded=true;
      if(action.woundBleed??action.swordBleed){swordLanded++;swordWound+=Math.max(0,critical>1?precriticalDamage:damage);}
      if(sequenceRoot.canonicalTaijutsu==='rush-combo'&&damage>0){rushLanded++;rushDamage+=damage;}
      if(critical>1&&damage>0)logs.push(`Critical hit: ${critical}× direct damage.`);
      packMomentum({...state,combatants:nextCombatants,gauge:nextGauge},nextActor,nextTarget,action,damage,logs);
      const hpBeforeHit = nextTarget.hp;
      nextTarget.hp = clamp(hpBeforeHit - damage, 0, nextTarget.maxHp);
      creditChakraDamage(nextTarget, hpBeforeHit - nextTarget.hp);
      if (guardReducedDamage && nextTarget.hp < hpBeforeHit) vitalityTargets.add(nextTarget.id);
      if (damage > 0 && !prepaidAction && !reactionAction && !action.counterattack &&
          !action.puppetCommand && !action.area && !action.bandTargets && !action.zone && !action.chainTargets &&
          nextTarget.side === 'enemy' && nextTarget.kind === 'enemy' &&
          ['taijutsu', 'weapon'].includes(action.formula) && formationMode(action) === 'contact') {
        recordCombatAttribute(state, nextActor, 'Strength');
      }
      if (damage > 0 && counterstepReducedDamage && nextActor.side === 'enemy') {
        recordCombatAttribute(state, nextTarget, 'Agility');
      }
      if (damage > 0 && !prepaidAction && action.id === 'chain-arc' && nextTarget.side !== nextActor.side &&
          !nextTarget.airborne && nextTarget.grounded !== false) {
        recordTerrainFollowupPractice({ ...state, combatants: nextCombatants }, nextActor, action.id, formationBandOf(nextTarget));
      }
      if (damage > 0 && !prepaidAction && !reactionAction && !action.noCombination) {
        recordQueuedFusionPractice({ ...state, combatants: nextCombatants, bandWalls: nextWalls }, nextActor, action, nextTarget);
      }
      if(damage>0)Object.assign(nextTarget,breakHidden(nextTarget));
      if(damage>0)nextTarget.pose = nextTarget.hp <= 0 ? 'ko' : 'hitLight';

      if(damage>0&&action.puppetBind&&nextTarget.hp>0){const p=activePuppet({combatants:nextCombatants},nextActor);if(p&&applyPuppetBind(nextActor,p,nextTarget))logs.push(`${nextTarget.name} is Bound: movement only, one target turn.`);}
      if(damage>0&&pendingCoating){const before=nextTarget.conditions?.poison;Object.assign(nextTarget,deliverCoating(nextTarget,nextActor,pendingCoating));logs.push(nextTarget.conditions?.poison!==before?`${nextTarget.name} receives Poison ${pendingCoating.tier}.`:`${nextTarget.name} resists the coating.`);pendingCoating=null;}
      if(damage>0)nextTarget.interruptSource={
        actorId:nextActor.id,side:nextActor.side,revision:Number(nextTarget.interruptSource?.revision||0)+1,
        ...(Number.isFinite(action.riderInterruptPower)?{riderInterrupt:{execution:lightningPrecision(attackActor),power:action.riderInterruptPower}}:{}),
      };
      const sparkNumb=action.sparkPrecision&&damage>0?
        lightningNumbChance(lightningPrecision(attackActor),nextTarget,lightningConductive(state,nextTarget),action.debuff.baseChance):null;
      Object.assign(nextTarget,directHitConditions(nextTarget,action,damage));
      if(action.id==='surging-current'&&damage>0&&nextTarget.hp>0)resolveWaterDisplacement({...state,combatants:nextCombatants,gauge:nextGauge},nextTarget,'Back',action,logs);
      applyTaijutsuDefenseHit({actor:attackActor,target:nextTarget,action,gauge:nextGauge,hadOrdinaryGuard:ordinaryGuard,damage,logs});
      if(enhancedChain&&damage>0&&nextTarget.hp>0&&!nextTarget.controlImmune){
        Object.assign(nextTarget,applyCondition(nextTarget,'slow','chakra',{turns:1,power:.1}));
        const delay=applyInstantDelay(nextGauge,nextTarget,15,meterSpeed(nextTarget));
        if(delay)logs.push(`${nextTarget.name} receives Slow I and Delay ${delay}.`);
      }
      if(action.id==='fan-the-embers'&&hasCondition(nextTarget,'burn')&&nextTarget.hp>0){const tick=Math.min(nextTarget.hp,burnTick(nextTarget)),burn=nextTarget.conditions.burn;nextTarget.hp-=tick;nextTarget.conditions={...nextTarget.conditions,burn:{...burn,remaining:burn.remaining-1}};if(burn.remaining<=1)delete nextTarget.conditions.burn;logs.push(`The gust accelerates ${tick} Burn damage and consumes one remaining tick.`);}
      const powderBlocked=action.id==='herbal-irritant'&&nextTarget.guarding;
      if(powderBlocked){nextTarget.guarding=false;nextTarget.guardSource=null;nextTarget.relationshipCover=null;logs.push(`${nextTarget.name}'s Guard blocks the herbal powder.`);}
      if(damage>0)positiveSequenceDamage=true;
      if(damage>0&&action.pushChance&&nextTarget.hp>0){
        const chance=debuffChance(attackActor,nextTarget,{...action,debuff:{baseChance:action.pushChance}})-massBonus(nextTarget,action);
        if(action.chartedPush&&isChartedBattlefield(state)){
          const geometry={...state,combatants:nextCombatants,chartedBattlefield:nextChartedBattlefield};
          const openingPlan=chartedDisplacementPlan(state,nextActor.id,nextTarget.id,{knownOnly:false});
          if(Math.random()*100<chance&&!consumeSealingAnchor(nextTarget,logs)){
            const pushed=openingPlan.path.length?applyChartedDisplacement(geometry,nextActor.id,nextTarget.id):openingPlan;
            if(pushed.path.length){
              nextChartedBattlefield=pushed.battle.chartedBattlefield;
              Object.assign(nextTarget,pushed.battle.combatants.find(unit=>unit.id===nextTarget.id));
              const visible=chartedVisible(pushed.battle,nextActor.side,nextTarget);
              logs.push(visible?`${nextTarget.name} is pushed to ${chartedTileLabel(pushed.to)}.`:'A target is displaced beyond current sight.');
              if(pushed.hazard){
                const damaged=applyChartedHazard(pushed.battle,nextTarget.id,pushed.hazard);
                Object.assign(nextTarget,damaged.combatants.find(unit=>unit.id===nextTarget.id));
                logs.push(chartedHazardMessage(pushed.battle, nextTarget.name, pushed.hazard, visible));
              }
            }else if(chartedVisible(geometry,nextActor.side,nextTarget)){
              logs.push(`${nextTarget.name} cannot be displaced. The path is obstructed.`);
            }
          }
        }else{
          const to=pushDestination(state,nextTarget);
          if(to&&Math.random()*100<chance&&!consumeSealingAnchor(nextTarget,logs)){if(action.id==='gale-front')moveThroughWindPath({...state,combatants:nextCombatants},nextTarget,to,logs);else nextTarget.formationBand=to;logs.push(`${nextTarget.name} is pushed to ${to}.`);}
        }
      }
      if(damage>0&&action.chakraShockwave&&nextTarget.hp>0&&!nextTarget.controlImmune){
        if(Math.random()*100<shockwaveKnockbackChance(attackActor,nextTarget,action)){
          const to=pushDestination(state,nextTarget);
          if(to&&!consumeSealingAnchor(nextTarget,logs)&&moveThroughWindPath({...state,combatants:nextCombatants},nextTarget,to,logs))
            logs.push(`${nextTarget.name} is pushed to ${to} by the shockwave.`);
          else {const delay=applyInstantDelay(nextGauge,nextTarget,10,meterSpeed(nextTarget));if(delay)logs.push(`${nextTarget.name} is staggered by the shockwave: Delay ${delay}.`);}
        }
      }
      if(cleaveGuard&&nextTarget.hp>0)Object.assign(nextTarget,applyCondition(nextTarget,'defense-down','physical',{power:.15,physicalOnly:true,turns:1}));
      if(action.disarming&&nextTarget.hp>0){const weapon=removableWeapon(nextTarget);if(weapon&&Math.random()*100<disarmChance(nextActor,nextTarget,action.disarmBase??55)){Object.assign(nextTarget,applyCondition(nextTarget,'disarmed','physical',{weapon,turns:2}));logs.push(`${nextTarget.name} is Disarmed: ${weapon}.`);}}
      if(action.chainSlowChance&&nextTarget.hp>0&&(action.chainSlowChance===100||Math.random()*100<disarmChance(nextActor,nextTarget,action.chainSlowChance)))Object.assign(nextTarget,applyCondition(nextTarget,'slow','physical',{power:action.chainSlowPower??.2,turns:action.chainSlowTurns??1}));
      if(action.arsenalAccuracyDown&&nextTarget.hp>0)Object.assign(nextTarget,applyCondition(nextTarget,'accuracy-down','physical',{power:10,turns:1,sourceTag:'arsenal'}));
      if(action.fanPush&&nextTarget.hp>0){
        const to=pushDestination(state,nextTarget);
        if(to&&massAllows(nextTarget,action)&&!consumeSealingAnchor(nextTarget,logs)){moveThroughWindPath({...state,combatants:nextCombatants},nextTarget,to,logs);logs.push(`${nextTarget.name} is pushed to ${nextTarget.formationBand}.`);}
        else if(action.blockedPushDelay){const delay=applyInstantDelay(nextGauge,nextTarget,action.blockedPushDelay,meterSpeed(nextTarget));logs.push(`${nextTarget.name} cannot move; ${action.label} applies Delay ${delay}.`);}
      }
      if(action.landedDelay&&nextTarget.hp>0){const delay=applyInstantDelay(nextGauge,nextTarget,action.landedDelay,meterSpeed(nextTarget));if(delay)logs.push(`${nextTarget.name} receives Delay ${delay}.`);}
      if(action.wirePull&&nextTarget.hp>0){const to=pullDestination(state,nextTarget);if(to&&massAllows(nextTarget,action)&&!consumeSealingAnchor(nextTarget,logs)){moveThroughWindPath({...state,combatants:nextCombatants},nextTarget,to,logs);logs.push(`${nextTarget.name} is pulled by the anchored wire to ${nextTarget.formationBand}.`);}else{const delay=applyInstantDelay(nextGauge,nextTarget,10,meterSpeed(nextTarget));logs.push(`${nextTarget.name} cannot move; anchored wire applies Delay ${delay}.`);}if(nextTarget.hp>0)Object.assign(nextTarget,applyCondition(nextTarget,'slow','physical',{power:.2,turns:1}));}
      if (action.pullChance && nextTarget.hp > 0) {
        const chance = windPullChance(attackActor, nextTarget, action.pullChance);
        if (Math.random() * 100 < chance) {
          if (action.chartedPull && isChartedBattlefield(state)) {
            const geometry = { ...state, combatants: nextCombatants, chartedBattlefield: nextChartedBattlefield };
            const pulled = applyChartedDisplacement(geometry, nextActor.id, nextTarget.id, {
              direction: 'pull', steps: CHARTED_PULL_STEPS
            });
            if (pulled.path.length && !consumeSealingAnchor(nextTarget, logs)) {
              nextChartedBattlefield = pulled.battle.chartedBattlefield;
              Object.assign(nextTarget,pulled.battle.combatants.find(unit=>unit.id===nextTarget.id));
              const visible = chartedVisible(pulled.battle, 'ally', nextTarget);
              logs.push(visible ? `${nextTarget.name} is pulled to ${chartedTileLabel(pulled.to)}.`
                : 'A target is displaced beyond current sight.');
              if (pulled.stopped === 'obstruction') logs.push('Vacuum Pull stops short.');
              if (pulled.hazard) {
                const damaged = applyChartedHazard(pulled.battle, nextTarget.id, pulled.hazard);
                Object.assign(nextTarget, damaged.combatants.find(unit => unit.id === nextTarget.id));
                logs.push(chartedHazardMessage(pulled.battle, nextTarget.name, pulled.hazard, visible));
              }
            } else {
              const delay = applyInstantDelay(nextGauge, nextTarget, 10, meterSpeed(nextTarget));
              logs.push(chartedVisible(geometry, 'ally', nextTarget)
                ? `${nextTarget.name} cannot move; Vacuum Pull applies Delay ${delay}.`
                : 'Vacuum Pull stops short.');
            }
          } else {
            const to = pullDestination(state, nextTarget);
            if (to && !consumeSealingAnchor(nextTarget, logs)) {
              const from = nextTarget.formationBand || 'Front';
              moveThroughWindPath({ ...state, combatants: nextCombatants }, nextTarget, to, logs);
              if (action.id === 'vacuum-pull') {
                recordFirestormOverlap({ ...state, combatants: nextCombatants }, nextActor, nextTarget, from, nextTarget.formationBand);
              }
              logs.push(`${nextTarget.name} is pulled to ${nextTarget.formationBand}.`);
            } else {
              const delay = applyInstantDelay(nextGauge, nextTarget, 10, meterSpeed(nextTarget));
              logs.push(`${nextTarget.name} cannot move; Vacuum Pull applies Delay ${delay}.`);
            }
          }
        } else logs.push(`${nextTarget.name} resists Vacuum Pull.`);
      }
      if(action.linkedAssault&&nextTarget.hp>0&&!escape.escaped)Object.assign(nextTarget,applyCondition(nextTarget,'linked-opening','physical',{turns:1,expireAtOwnTurnStart:true,callerId:nextActor.id,callerSide:nextActor.side}));
      if(action.id==='weapon-feint'&&nextTarget.hp>0)Object.assign(nextTarget,applyCondition(nextTarget,'weapon-opening','physical',{turns:2,callerSide:nextActor.side}));
      if(action.wireBind&&nextTarget.hp>0){
        const bound=Math.random()*100<wireRestraintChance(wireRestraintQuality(nextActor),nextTarget);
        if(bound)Object.assign(nextTarget,applyCondition(nextTarget,'bind','physical',{turns:1,sourceTag:'wire-snare'}));
        logs.push(bound?`${nextTarget.name} is bound by Wire Snare for one turn.`:`${nextTarget.name} resists Wire Snare.`);
      }
      if(nextTarget.hp>0)for(const rider of senbonRiders(nextActor,action,Math.random,nextTarget)){Object.assign(nextTarget,applyCondition(nextTarget,rider.id,'physical',{power:rider.power,turns:2}));logs.push(`${action.label}: ${rider.id} application check succeeds.`);}
      if(anatomicalRead?.chance&&damage>0&&nextTarget.hp>0){
        if(Math.random()*100<anatomicalRead.chance){
          Object.assign(nextTarget,applyCondition(nextTarget,'anatomical-disruption','physical',{turns:1,type:anatomicalRead.type}));
          logs.push(`${nextTarget.name} suffers Anatomical Disruption for one turn.`);
        } else logs.push(`${nextTarget.name} resists Anatomical Disruption.`);
      }
      const statusChance = sparkNumb??(action.debuff?.label==='Bleed'&&critical>1&&precriticalDamage<=0?null:hitCount(action)>1||action.positiveDamageRider&&damage<=0?null:powderBlocked?null:action.element==='Fire'&&wasWet?null:debuffChance(attackActor, nextTarget, action));
      const rolledStatus = statusChance != null && nextTarget.hp > 0;
      if (rolledStatus && Math.random() * 100 < statusChance) {
        const debuffId=statusId(action.debuff.label);
        const applied=applyCondition(nextTarget,debuffId,action.debuffSource||(action.category==='Genjutsu'?'illusion':action.element?'chakra':'physical'),action.category==='Genjutsu'?illusionOptions(nextActor,action):{...(action.id==='dust-marker'?{callerSide:nextActor.side,sourceTag:'dust'}:{}),...(action.id==='soot-wisp'?{sourceTag:'smoke'}:{}),...(debuffId==='coordination-opening'?{callerId:nextActor.id,callerSide:nextActor.side}:{}),...(action.debuff.options||{}),...(debuffId==='bleed'?{tickDamage:Math.max(1,Math.floor((critical>1?precriticalDamage:damage)*.2))}:{}),...(action.positiveDamageRider&&debuffId==='slow'?{turns:Math.max(action.debuff.options?.turns||2,nextTarget.conditions?.slow?.remaining||0)}:{})});
        if(applied!==nextTarget){
          const slowBlocked=hasCondition(nextTarget,'slow-ward')&&!hasCondition(applied,'slow-ward');
          const footingBlocked=!!nextTarget.footingProtection&&!applied.footingProtection;
          const beforeSpeed=action.sparkPrecision?meterSpeed(nextTarget):0;
          Object.assign(nextTarget,applied);
          const sparkDelay=action.sparkPrecision?applyInstantDelay(nextGauge,nextTarget,5,beforeSpeed):0;
          logs.push(slowBlocked?`${nextTarget.name}'s physical Slow ward is spent; Slow is blocked.`:footingBlocked?`${nextTarget.name}'s Footing blocks Off-Balance and is spent.`:
            action.sparkPrecision?`${nextTarget.name} is numbed by ${action.label}${sparkDelay?` and receives Delay ${sparkDelay}`:''}.`:`${nextActor.name}'s ${action.label} leaves ${nextTarget.name} ${action.debuff.label}.`);
        }
      } else if (rolledStatus && statusChance > 0 && action.category === 'Genjutsu' && nextActor.side === 'enemy') {
        recordCombatAttribute(state,nextTarget,'Resolve');
      }

      Object.assign(nextTarget,recordIllusionExposure(nextTarget,action));
      if(action.chanceDelay&&damage>0&&nextTarget.hp>0&&nextGauge?.readyAt?.[nextTarget.id]!=null){
        const chance=debuffChance(attackActor,nextTarget,{...action,debuff:{baseChance:action.chanceDelay.baseChance}});
        if(Math.random()*100<chance){const delayed=applyInstantDelay(nextGauge,nextTarget,action.chanceDelay.points,meterSpeed(nextTarget));if(delayed)logs.push(`${nextTarget.name} is delayed by ${delayed} timeline points.`);}
      }
      const delayPoints=Number(action.timelineDelayPoints||0)+(delayBonusActive?Number(action.timelineDelayBonusIfCondition?.points||0):0);
      if(delayPoints>0&&nextTarget.hp>0&&nextGauge?.readyAt?.[nextTarget.id]!=null){
        const appliedDelay=applyInstantDelay(nextGauge,nextTarget,delayPoints,meterSpeed(nextTarget));
        if(appliedDelay)logs.push(`${nextTarget.name} is delayed by ${appliedDelay} timeline points.`);
      }
      if(step?.counter)replyWithTaijutsu(nextTarget,nextActor,step.counter);
      else if(strike===0&&!parried&&ordinaryGuard&&damage>0){
        const replied=replyWithTaijutsu(nextTarget,nextActor,guardCounterFor(nextTarget,action,{ordinaryGuard:true}));
        if(replied&&action.canonicalGuardBreaker)guardBreakerPunished=true;
      }
      if(contactLanded&&(action.canonicalTaijutsu||action.id==='sweeping-kick')){
        canonicalTaijutsuHit({state:{...state,combatants:nextCombatants,gauge:nextGauge},actor:nextActor,target:nextTarget,action,setup:taijutsuSetup,damage,logs});
      }
      }
      if(taijutsuParryReply&&!replyWithTaijutsu(nextTarget,nextActor,taijutsuParryReply))replyWithKunai(nextTarget,nextActor,action,false);
      enhancedChain?.record({id:nextTarget.id,damage,substituted:escape.escaped});
      if(sequenceRoot.canonicalTaijutsu!=='rush-combo'){
        if(hitCount(action)>1||isBandAttack(action))logs.push(`${nextActor.name} uses ${action.label} on ${nextTarget.name} for ${damage} damage.`);
        else logs.unshift(`${nextActor.name} uses ${action.label} on ${nextTarget.name} for ${damage} damage.`);
      }
      if(escape.escaped&&hitCount(action)>1)break;
      if (nextTarget.hp <= 0) logs.push(`${nextTarget.name} is knocked out.`);
    }
    if(diversion.diverted)break;
    }
    if(shed)shedRetreat({...state,combatants:nextCombatants},nextTarget,!shedLanded,logs);
    if((action.woundBleed??action.swordBleed)&&nextTarget.hp>0&&swordLanded===(action.chainSequence?1:hitCount(action))&&swordWound>0&&(action.id!=='sword-quickdraw'||action.quickdrawReady)&&Math.random()*100<(action.woundBleed??action.swordBleed)){Object.assign(nextTarget,applyCondition(nextTarget,'bleed','physical',{turns:3,tickDamage:Math.max(1,Math.floor(swordWound*.2))}));logs.push(`${action.label} applies Bleed once after the sequence.`);}
    if(hunterLanded)consumeHunter(nextActor,nextTarget,action);
    if(prediction&&!sequenceLanded){
      const reply=resolvePredictedReply({...state,chartedBattlefield:nextChartedBattlefield,combatants:nextCombatants,bandWalls:nextWalls,gauge:nextGauge,log:[]},nextTarget,nextActor,logs);
      if(reply){mergeReplyTerrain(reply);if(reply.gauge)nextGauge=reply.gauge;for(const updated of reply.combatants){const existing=nextCombatants.find(a=>a.id===updated.id);if(existing)Object.assign(existing,updated);}logs.push(...reply.log);}
    }
    if(sequenceRoot.canonicalTaijutsu==='rush-combo')logs.push(`${sequenceRoot.label}: ${rushLanded} of ${hitCount(sequenceRoot)} strikes deal ${rushDamage} total damage.`);
    if(hitCount(action)>1&&positiveSequenceDamage&&nextTarget.hp>0&&action.debuff){
      const chance=debuffChance(attackActor,nextTarget,action);
      if(Math.random()*100<chance){const applied=applyCondition(nextTarget,statusId(action.debuff.label),'physical',action.debuff.options);if(applied!==nextTarget){Object.assign(nextTarget,applied);logs.push(`${action.label} applies ${action.debuff.label} once after the sequence.`);}}
    }
    }
    if(volleyRoot)action=volleyRoot;
  }

  if(action.canonicalGuardBreaker&&guardBreakerPunished){
    nextActor.pendingFormationRecovery=Number(nextActor.pendingFormationRecovery||0)+GUARD_BREAKER_MISS_DELAY;
    logs.push(`${nextActor.name}'s committed Guard Breaker adds ${GUARD_BREAKER_MISS_DELAY} recovery.`);
  }
  if(action.houndingRush)houndingRetreat({...state,combatants:nextCombatants},nextActor,action.houndingMarked,action.houndingRetreat,logs);
  if (executingCastId && nextActor.casting?.actionId === executingCastId) recordCompletedMissionCast(state,nextActor,nextActor.casting);
  consumeOil(nextCombatants,spentOil);
  let resolved=normalizePuppets(resolveToolMovement(state,{
    ...state,
    combatants: syncBattlefield({combatants:nextCombatants}).combatants,
    ...(nextThreadObjects?{threadObjects:nextThreadObjects}:{}),
    bandWalls:nextWalls,
    elementReads: nextElementReads,
    inventory,
    sensoryEvents:nextSensoryEvents,
    ...(nextChartedBattlefield ? { chartedBattlefield: nextChartedBattlefield } : {}),
    ...(nextGauge?{gauge:nextGauge}:{}),
    log: [...state.log, ...(impulse ? [`${actor.name} acts on instinct instead of following the original command.`] : []), ...logs].slice(-18),
    lastImpulse: impulse ? actor.name : null,
    turnIndex: state.turnIndex + 1
  }));
  if(focusInterrupt)resolved=settleFocusInterrupt(resolved,focusInterrupt.id,focusInterrupt.preparation);
  resolved=contradictCorridors(state,resolved);
  resolved=reconcileWaterPrisons(resolved);
  for (const id of vitalityTargets || []) {
    const defender = resolved.combatants.find(member => member.id === id);
    if (defender?.hp > 0) recordCombatAttribute(resolved, defender, 'Vitality');
  }
  return flickerPlan||['gust-step','loyal-rush'].includes(action.effect)?resolveQuickdrawEntry(state,resolved,actor.id):resolved;
}

function resolvePredictedReply(state,defender,attacker,logs){
 if(!counterActorReady(defender)||attacker.hp<=0)return null;
 const basic=(defender.actions||[]).filter(a=>basicAttackCandidate(a)&&a.basePower>0&&canUse(defender,a)).filter(a=>{const p=formationPlanForAction(state,defender,a,attacker);return p.legal&&!p.bandsMoved;}).sort((a,b)=>(b.id===defender.preferredBasicAttackId)-(a.id===defender.preferredBasicAttackId)||b.basePower-a.basePower)[0];
 if(!basic){logs.push(`${defender.name}'s Predicted Counter finds no available basic attack in range.`);return null;}
 const counter={...basic,label:`Predicted Counter — ${basic.label}`,cost:0,cooldown:0,handSigns:0,damageScale:Number(basic.damageScale??1)*.75,counterattack:true,noReactions:true,noCombination:true,ambushCommitted:false};
 logs.push(`${defender.name} triggers Predicted Counter.`);
 return resolveAction(state,defender.id,counter.id,attacker.id,false,counter);
}

function resolveItem(state, actorId, itemId, targetId) {
  const actor = state.combatants.find(c => c.id === actorId);
  if(waterPrisonActionBlocked(actor))return state;
  const target = state.combatants.find(c => c.id === targetId);
  let item = itemById(itemId);
  const quantity = state.inventory?.[itemId] || 0;
  if (!actor || actor.side !== 'ally' || !itemTargetValid(actor, target, item, state) || quantity <= 0) return state;

  const nextWalls=structuredClone(state.bandWalls||{});
  let nextChartedBattlefield = state.chartedBattlefield;
  if(['smoke-bomb','explosive-tag'].includes(itemId)&&state.carriedPacks){if(readyOwnedCount(state,actor,itemId)<1)return state;state=spendOwnedMaterial(state,actorId,itemId);}
  const nextCombatants = breakQuietPreparations(cloneCombatants(state),actor,item);
  const nextActor = nextCombatants.find(c => c.id === actor.id);
  clearPackGuard(nextCombatants,nextActor.id);
  if(nextActor.braceCommandGuard){nextActor.guarding=false;nextActor.guardSource=null;nextActor.braceCommandGuard=false;}
  let nextTarget = nextCombatants.find(c => c.id === target.id);
  const nextInventory = { ...state.inventory, [itemId]: quantity - 1 };
  let nextGauge=state.gauge?{...state.gauge,readyAt:{...state.gauge.readyAt}}:null;
  const logs = [`${nextActor.name} uses ${item.label} on ${nextTarget.name}.`];

  item=commitCoordinated(nextActor,commitStealthAction(nextActor,item));
  nextActor.disguise=null;
  if (item.effect === 'heal') {
    const restored = Math.min(poisonHealing(nextTarget,item.amount), Math.max(0, nextTarget.maxHp - nextTarget.hp));
    nextTarget.hp = clamp(nextTarget.hp + restored, 0, nextTarget.maxHp);
    logs.push(`${nextTarget.name} recovers ${restored} HP.`);
  } else if (item.effect === 'chakra') {
    const restored = Math.min(item.amount, Math.max(0, nextTarget.maxChakra - nextTarget.chakra));
    nextTarget.chakra = clamp(nextTarget.chakra + item.amount, 0, nextTarget.maxChakra);
    logs.push(`${nextTarget.name} recovers ${restored} Chakra.`);
  } else if (item.effect === 'cleanse') {
    if (nextTarget.weakened > 0) {
      const label = nextTarget.weakenedLabel || 'disruption';
      nextTarget.weakened = 0;
      nextTarget.weakenedLabel = null;
      logs.push(`${nextTarget.name}'s ${label} condition is cleared.`);
    } else {
      logs.push('No removable disruption was present, but the salve is still spent.');
    }
  } else if (item.effect === 'veil') {
    nextTarget.guarding = true;
    logs.push(`${nextTarget.name} disappears into cover; the next clean hit will be partially absorbed.`);
  } else if (item.effect === 'damage') {
    const routing=routeSummonPacket(nextCombatants,nextActor,nextTarget,{...item,basePower:item.amount},logs);nextTarget=routing.target;
    const intended=nextTarget;nextTarget=disguiseRedirect(nextCombatants,nextActor,nextTarget,item);if(nextTarget!==intended)logs.push(`The disguise draws the item attack onto ${nextTarget.name}.`);
    const tactical=consumeOpening(nextActor,nextTarget,item);tactical.damageMultiplier=Math.max(tactical.damageMultiplier,ambushProfile(nextActor,nextTarget,item).damage);
    const relay=relayAccuracy(nextActor,nextTarget,item);
    commitRelayAttempt(nextActor,[nextTarget],item);
    const prediction=predictionReady(nextTarget,item);
    const itemChance=Math.min(100,(item.accuracy??100)+Math.max(relay.bonus,ambushProfile(nextActor,nextTarget,item).accuracy,flickerOpening(nextActor,item)))-Math.max(accuracyPenalty(nextActor,nextTarget,item),relay.penalty,smokePenalty(state,nextTarget,item),steamAccuracyPenalty(state,nextActor,nextTarget,item))-Math.max(tacticalEvasion(nextTarget,item),flickerEvasion(nextTarget,item,nextActor))-shedBonus(nextTarget,item);
    if(flickerOpening(nextActor,item))Object.assign(nextActor,removeCondition(nextActor,'flicker-opening'));
    Object.assign(nextTarget,spendFlickerEvasion(nextTarget,item));
    const shed=spendShed(nextTarget,item,logs);let shedItemLanded=false;
    consumeAdvance(nextTarget,item);
    if(prediction)nextTarget.predictedCounter={...nextTarget.predictedCounter,uses:0};
    consumeDisguise(nextTarget,nextActor,item);
    Object.assign(nextActor,consumeVeilAttempt(nextActor,nextTarget,item));nextActor.herbalIrritant=false;
    const diversion=divertToDecoy(nextTarget,item,nextActor);Object.assign(nextTarget,diversion.target);if(diversion.clearedByArea)logs.push(`The area attack disperses ${nextTarget.name}'s clone.`);
    const hit = !diversion.diverted && Math.random() * 100 < itemChance;
    if(diversion.diverted){logs.push(`${item.label} strikes ${nextTarget.name}'s ${diversion.phantom?'Phantom Double':'clone'}. The decoy vanishes; the item is consumed.`);
    }else if (!hit) {
      logs.push(`${item.label} misses, but the prepared item is consumed.`);
      if(prediction){const reply=resolvePredictedReply({...state,combatants:nextCombatants,bandWalls:nextWalls,gauge:nextGauge,log:[]},nextTarget,nextActor,logs);if(reply){if(reply.chartedBattlefield)nextChartedBattlefield=reply.chartedBattlefield;Object.assign(nextWalls,reply.bandWalls||{});if(reply.gauge)nextGauge=reply.gauge;for(const updated of reply.combatants){const existing=nextCombatants.find(a=>a.id===updated.id);if(existing)Object.assign(existing,updated);}logs.push(...reply.log);}}
    } else {
      let damage = Math.max(0,Math.round(guardDamage(nextTarget,item,absorbBandWall(nextWalls,nextTarget,{...item,basePower:item.amount},(item.amount||0)*damageFactor(nextActor,item)*tactical.damageMultiplier,wallClock(state),logs))));
      const escape=substituteHit(nextTarget,item,damage);Object.assign(nextTarget,escape.target);
      if(escape.escaped){logs.push(`${nextTarget.name}'s Substitution cancels ${damage} item damage.`);}else{shedItemLanded=true;
      if(nextTarget.guarding){
       if(nextTarget.relationshipCover){nextTarget.coverResolvedSaved=Math.max(0,Math.round(damage*(.5/Math.max(.3,Math.min(.5,Number(nextTarget.relationshipCover.multiplier||.5)))))-damage);nextTarget.coverResolvedCount=Number(nextTarget.coverResolvedCount||0)+1;nextTarget.relationshipCover=null;}
       nextTarget.guarding=false;nextTarget.guardSource=null;
      }
      damage=absorbSummonBarrier(nextTarget,damage,logs,{...state,combatants:nextCombatants},item);damage=Math.round(damage*dampeningFactor({combatants:nextCombatants},nextTarget,item));
      if(routing.markedGuard&&nextTarget.id===routing.target.id)damage=Math.round(damage*routing.markedGuard);
      damage=painSuppressionDamage(nextTarget,damage,{consume:true});
      damage=shelterDamage(nextCombatants,nextTarget,{...item,basePower:item.amount},damage,logs,routing.target.id!==targetId);
      consumeHunter(nextActor,nextTarget,item);
      packMomentum({...state,combatants:nextCombatants,gauge:nextGauge},nextActor,nextTarget,item,damage,logs);
      nextTarget.hp = clamp(nextTarget.hp - damage, 0, nextTarget.maxHp);
      if(damage>0)Object.assign(nextTarget,breakHidden(nextTarget));
      nextTarget.pose = nextTarget.hp <= 0 ? 'ko' : 'hitLight';
      if(damage>0)nextTarget.interruptSource={actorId:nextActor.id,side:nextActor.side,revision:Number(nextTarget.interruptSource?.revision||0)+1};
      Object.assign(nextTarget,directHitConditions(nextTarget,{},damage));
      logs.push(`${item.label} deals ${damage} damage to ${nextTarget.name}.`);
      if (nextTarget.hp <= 0) logs.push(`${nextTarget.name} is knocked out.`);
      }
    }
    if(shed)shedRetreat({...state,combatants:nextCombatants},nextTarget,!shedItemLanded,logs);
  }

  return {
    ...state,
    combatants: syncBattlefield({combatants:nextCombatants}).combatants,
    bandWalls:nextWalls,
    ...(nextChartedBattlefield ? { chartedBattlefield: nextChartedBattlefield } : {}),
    inventory: nextInventory,
    ...(nextGauge?{gauge:nextGauge}:{}),
    log: [...state.log, ...logs].slice(-18),
    turnIndex: state.turnIndex + 1
  };
}

function enemyAction(state, actor) {
  const allies = living(state.combatants, 'ally');
  const weakest = [...allies].sort((a, b) => (a.hp / a.maxHp) - (b.hp / b.maxHp))[0];
  const available = getAvailableActions(actor).filter(action => !action.disabled);
  const targeted = available.filter(action => action.targetType === 'enemy');
  const guard = available.find(action => action.id === 'guard');
  const elemental = targeted.filter(action => action.element);

  let action = null;
  if (actor.hp / actor.maxHp < 0.3 && guard && Math.random() < 0.28) action = guard;
  else if (actor.role === 'Trickster' && Math.random() < 0.45) action = targeted.find(item => item.category === 'Genjutsu');
  else if (actor.role === 'Scout' && Math.random() < 0.42) action = targeted.find(item => item.category === 'Weapon Arts');
  else if (actor.role === 'Bruiser' && Math.random() < 0.55) action = targeted.find(item => item.label === 'Driving Strike');
  else if (elemental.length && Math.random() < 0.3) action = elemental[Math.floor(Math.random() * elemental.length)];
  if (!action) action = targeted[Math.floor(Math.random() * targeted.length)] || guard || available[0];
  if (!action) return state;

  const preferred = action.targetType === 'enemy' && Math.random() < 0.38 ? weakest?.id : null;
  return resolveAction(state, actor.id, action.id, preferred, false);
}

export function advanceEnemies(inputState) {
  let state = normalizeTurn(inputState);
  let safety = 0;
  while (!state.winner && safety++ < 20) {
    const actor = getCurrentActor(state);
    if (!actor || actor.side === 'ally') break;
    state = normalizeTurn(enemyAction(state, actor));
  }
  return state;
}

export function playerAct(inputState, actionId, targetId) {
  let state = normalizeTurn(inputState);
  const actor = getCurrentActor(state);
  if (!actor || actor.side !== 'ally') return state;
  let actualActionId = actionId;
  const override = impulseOverride(actor, actionId, state);
  if (override) actualActionId = override;
  state = resolveAction(state, actor.id, actualActionId, targetId, !!override);
  return advanceEnemies(normalizeTurn(state));
}

export function playerUseItem(inputState, itemId, targetId) {
  let state = normalizeTurn(inputState);
  const actor = getCurrentActor(state);
  if (!actor || actor.side !== 'ally') return state;
  state = resolveItem(state, actor.id, itemId, targetId);
  return advanceEnemies(normalizeTurn(state));
}

export function restartCombat(run) {
  return advanceEnemies(createCombat(run));
}

// Reactions preserve the outer turn/gauge sequence and cannot recurse.
export function resolveQuickdrawCounters(input,enemyId){
 let state=resolveInterceptionCounters(input,enemyId);
 for(const defenderId of input.combatants.filter(a=>a.id!==enemyId).map(a=>a.id)){
  const enemy=state.combatants.find(a=>a.id===enemyId),defender=state.combatants.find(a=>a.id===defenderId);
  if(!enemy||enemy.hp<=0)break;
  if(!defender||defender.side===enemy.side||!counterActorReady(defender)||!defender.actions?.some(a=>a.id==='quickdraw-counter')||!swordReady(defender)||Number(defender.cooldowns?.['quickdraw-counter']||0)>0||!relayTargetValid(defender,enemy))continue;
  const reply={...QUICKDRAW_COUNTER,cooldown:0,reactionOnly:false,counterattack:true,noReactions:true,noCombination:true};
  if(!canUse(defender,reply)||toolsReason(state,defender,reply))continue;
  const plan=formationPlanForAction(state,defender,reply,enemy);if(!plan.legal||plan.bandsMoved)continue;
  const result=resolveAction(state,defender.id,reply.id,enemy.id,false,reply);
  if(result===state)continue;
  state={...result,order:state.order,turnIndex:state.turnIndex,round:state.round,combatants:result.combatants.map(a=>a.id===defender.id?{...a,cooldowns:{...a.cooldowns,'quickdraw-counter':3}}:a)};
 }
 return state;
}
export function resolveQuickdrawEntry(before,after,actorId){
 const prior=before.combatants.find(a=>a.id===actorId),next=after.combatants.find(a=>a.id===actorId);
 return prior&&next&&formationBandOf(prior)!=='Front'&&formationBandOf(next)==='Front'?resolveQuickdrawCounters(after,actorId):after;
}

export function resolveInterceptionCounters(input,enemyId){
 let state=input;
 for(const defenderId of input.combatants.filter(a=>a.id!==enemyId).map(a=>a.id)){
  const enemy=state.combatants.find(a=>a.id===enemyId),defender=state.combatants.find(a=>a.id===defenderId);
  if(!enemy||enemy.hp<=0)break;
  if(!defender||defender.side===enemy.side||!counterActorReady(defender)||!defender.actions?.some(a=>a.id==='interception-thrust')||Number(defender.cooldowns?.['interception-thrust']||0)>0||!relayTargetValid(defender,enemy))continue;
  const reply={...INTERCEPTION_THRUST,cooldown:0,reactionOnly:false,counterattack:true,noReactions:true,noCombination:true};
  if(!canUse(defender,reply)||toolsReason(state,defender,reply))continue;
  const plan=formationPlanForAction(state,defender,reply,enemy);if(!plan.legal||plan.bandsMoved)continue;
  const result=resolveAction(state,defender.id,reply.id,enemy.id,false,reply);if(result===state)continue;
  state={...result,order:state.order,turnIndex:state.turnIndex,round:state.round,combatants:result.combatants.map(a=>a.id===defender.id?{...a,cooldowns:{...a.cooldowns,'interception-thrust':3}}:a)};
 }
 return state;
}
