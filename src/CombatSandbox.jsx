import { acknowledgeInspection } from './fieldInspectionRead.js';
import {colonyMarkers} from './colonySlug.js';
import {chooseKageoRetreat} from './dogAdvanced.js';
import {chooseMoroReactions} from './snakeAdvanced.js';
import {frogDestination,frogPassengers} from './frogTransport.js';
import {withdrawalPlan} from './smokeWithdrawal.js';
import {storedWeaponChoices,storageDrawSelection} from './arsenalScrolls.js';
import {senbonChoices,senbonOptions,SENBON_EFFECTS} from './senbonTechniques.js';
import {readyWeaponChoices,activeWeaponLabel,quickSwapSelection} from './readyWeapons.js';
import {cinderBand,visibleCinderMines,selectedCinderMine} from './cinderMines.js';
import {fireBoundaryChoice,activeFireWalls} from './fireWall.js';
import {toolFieldChoice,activeToolFields,wireTripLineBoundary,wireTripLineBoundaries,trapSpent} from './toolFields.js';
import {ricochetPath} from './ricochet.js';
import {storageRetrievalRows} from './sealedInventory.js';
import {playerRetrieveStorage} from './combatTimeline.js';
import {chakraLockTarget,lockdownBand} from './sealingCapstones.js';
import {SEAL_ELEMENTS,dampeningChoice} from './sealing.js';
import {sealBreakChoices,selectedSealBreak} from './sealBreak.js';
import {castReadReport,castReadText} from './advancedSensory.js';
import {blindspotBand,blindspotPlan,releaseSuppression,hidden,squadVeilChoice,breaksSquadVeil,strainsSignature} from './stealth.js';
import {sensoryVisibleTo,sensoryBandRead,sensoryTargetValid,latestCanonicalPulseReport,signatureSuppressionBonus,signatureStrained,groupConcealmentActive,pulseExposed} from './sensory.js';
import {activePuppet,puppetStepPlan} from './puppetry.js';
import {tetherPlan,threadOptions,threadPlan} from './chakraThread.js';
import {gustStepPlan,gustStepBand} from './windMovement.js';
import {waterTargetValid} from './waterCombat.js';
import {activeStaticFields,staticFieldBand} from './elementalTerrain.js';
import {wallBand,wallRows,wallName,wallReason} from './bandWalls.js';
import {anchoredGroundRecipients,anchorGroundBand,endStoneArmor} from './canonicalEarth.js';
import {toxinCarriers,chosenToxinCarrier} from './toxinState.js';
import {toxinTargetValid} from './toxinCombat.js';
import {isAdvancedGenjutsu,genjutsuTargetEligible} from './advancedGenjutsu.js';
import {isBandAttack,bandPairChoice,bandChoices,validBandTargets,chooseBandTargets,bandTargetEligible} from './bandTargets.js';
import {chooseSummonTactic,hasSummonTactics} from './summonTactics.js';
import {summonArt} from './summonArt.js';
import {isShurikenFan,fanChoices,chooseFanTargets,validFanTargets} from './shurikenFan.js';
import {elementalTargetReason} from './elementalInteractions.js';
import {disguiseChoice,disguiseOptions,chooseTransformation,disguiseSummary} from './transformation.js';
import {substitutionChoice,substitutionLabel,chooseSubstitution,academyDefenseSummary,clonePriority,clonePriorityTargets,chooseClonePriority,clonePlan,clonePlanLabel} from './academyDefenses.js';
import './academy-defenses.css';
import {upgradeCombatRules} from './combatRulesMigration.js';
import {conditionRows,canCure,CONDITIONS,supportTargetValid,hasCondition} from './combatConditions.js';
import CombatDetailsModal from './CombatDetailsModal.jsx';
import BodyFlickerControls from './BodyFlickerControls.jsx';
import { bodyFlickerDestinations, isBandMovementAction } from './bodyFlicker.js';
import TerrainFollowupQueue from './TerrainFollowupQueue.jsx';
import QueuedFusion, { CombinationEndNotice, SteamZoneChips } from './QueuedFusion.jsx';
import { markCombinationTurns } from './combinationTimeline.js';
import { latestQueuedFusionEnd } from './queuedFusionOutcome.js';
import { latestTerrainFollowupEnd } from './terrainFollowupOutcome.js';
import { latestFirestormEnd } from './firestormOutcome.js';
import { activeQueuedFusion, QUEUED_FUSION_RECIPES } from './queuedFusions.js';
import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { presentationMessage } from './combatPresentation.js';
import ChartedBattlefield, { LanternRunNotes, LanternRunObjectives, MapGlyph } from './ChartedBattlefield.jsx';
import './map-first-combat.css';
import MapFirstTurnOrder from './MapFirstTurnOrder.jsx';
import { canPreviewTurnOrderCast, getTurnOrderCastReach } from './turnOrderCastReach.js';
import MapFirstTechniqueBrowser from './MapFirstTechniqueBrowser.jsx';
import MapFirstFolio from './MapFirstFolio.jsx';
import { readTechniqueAim } from './techniqueAim.js';
import { getDraftTechniqueReach } from './draftTechniqueReach.js';
import { defaultTechniqueFavorites, readTechniqueFavorites, techniquePreferenceStorage,
  toggleTechniqueFavorite, writeTechniqueFavorites } from './techniqueRepertoire.js';
import {
  chartedCoverObject, chartedCoverPoint, chartedMoves, chartedPosition, chartedSurveyedTiles,
  chartedTileKey, chartedTileLabel, chartedVisible, isChartedBattlefield
} from './chartedBattlefield.js';
import { chartedObjectInteraction, interactChartedObject } from './chartedObjects.js';
import {
  chartedAreaPlan, chartedPlayerLog, chartedPointFromTarget, chartedTargetCode
} from './chartedCombat.js';
import {
  createChartedMoveDraft, previewChartedMoveDraft, resolveChartedMoveDraft, validChartedMoveDraft
} from './chartedMoveDraft.js';
import { getInterruptRepositionReturn, stageInterruptReposition } from './interruptReposition.js';
import { getStagedInterruptTurnOrder } from './interruptTurnOrder.js';
import CombatActionBanner from './CombatActionBanner.jsx';
import { catIntent, MUTANT_CAT_ID } from './mutantCat.js';
import './mutant-cat.css';
import { outcomeLabels, castingReadout } from './combatReadability.js';
import { reactionLabel } from './combatReactions.js';
import { getJoninBattleAsset, getJoninPortrait } from './joninAssets.js';
import useCombatAnimation from './useCombatAnimation.js';
import CombatAnimationEffects from './CombatAnimationEffects.jsx';
import { getEnemyAsset } from './enemyAssets.js';
import { chooseRokuReactions } from './summonGuard.js';
import { summonMenuActions, summonTargetReason, chanceRows, summonRange } from './summonPresentation.js';
import './summon-presentation.css';
import { getGeninAsset } from './geninAssets.js';
import { equipmentLabels } from './equipment.js';
import {
  advanceEnemies,
  getActionPreview,
  getAvailableActions,
  getAvailableItems,
  getCastProjection,
  getChartedActionPreview,
  getCurrentActor,
  getItemPreview,
  getTimelineEntries,
  playerAct,
  playerCancelTerrainFollowup,
  playerQueuedFusion,
  playerTerrainFollowup,
  playerUseItem,
  restartCombat
} from './combat.js';
import { FIGHT_CATEGORY_ORDER, techniqueById } from './techniques.js';
import { applyBingoKnowledgeToBattle, enemyKnowledgeSummary } from './bingoBook.js';
import {
  getAvailableTacticActions,
  getTacticPreview,
  resolveTacticAction
} from './tacticsCombat.js';
import {
  createCombatTelemetry,
  finalizeCombatTelemetry,
  recordCombatResolution
} from './combatGrowth.js';

const phoneBattle = () => window.matchMedia(
  '(max-width: 500px), (orientation: landscape) and (max-height: 500px) and (max-width: 1024px) and (pointer: coarse)'
).matches;

function Crest({ size = 30 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 48" aria-label="Dawn Village crest">
      <g fill="none" stroke="currentColor" strokeWidth="6" strokeLinecap="round">
        <line x1="10" y1="34" x2="54" y2="34" />
        <line x1="32" y1="22" x2="32" y2="10" />
        <line x1="21" y1="24" x2="15" y2="15" />
        <line x1="43" y1="24" x2="49" y2="15" />
      </g>
    </svg>
  );
}

function BattleArt({ actor, charted = false }) {
  const [failedSrc, setFailedSrc] = useState(null);
  const creatureArt=summonArt(actor);
  if(creatureArt&&failedSrc!==creatureArt)return <img className="m3-character-img dv86-summon-art" src={creatureArt} alt={`${actor.name}, ${actor.contractFamily} summon`} onError={()=>setFailedSrc(creatureArt)}/>;
  if (actor.kind === 'summon') return <div className="dv84-summon-token" role="img" aria-label={`${actor.name}, ${actor.contractFamily} summon`}><b>{actor.name}</b><span>{actor.contractFamily}</span><small>Rank {actor.summonRank} · {actor.summonSize}</small></div>;
  if(actor.kind==='puppet')return <div className='m3-placeholder-art'><span aria-label='Field Training Puppet'>P</span></div>;
  const enemyArtActor = charted && actor.role?.toLowerCase() === 'trickster' && actor.name === 'Hired Shinobi'
    ? { ...actor, name: 'Roadside Trickster' } : actor;
  const art = actor.catFormPose ? `/assets/enemies/mutant_cat/mutant_cat_${actor.catFormPose}.png` : actor.kind === 'jonin' ? getJoninBattleAsset('rear', actor.pose || 'idle') : actor.kind === 'enemy' ? getEnemyAsset(enemyArtActor, actor.pose || 'idle') : getGeninAsset(actor.sourceStudent, 'battle', actor.pose || 'idle');
  const failed = failedSrc === art;
  if(actor.catFormPose && !failed)return <img className="m3-character-img dv27-cat-form" src={art} alt={`${actor.name} · temporary giant cat form`} onError={()=>setFailedSrc(art)}/>;
  if (actor.kind === 'jonin') {
    if (art && !failed) return <img className="m3-character-img m6-jonin-character-img" src={art} alt={actor.name} onError={() => setFailedSrc(art)}/>;
    return <div className="m3-jonin-art"><div className="m3-jonin-head"><span><Crest size={18}/></span></div><div className="m3-jonin-body"/></div>;
  }
  if (actor.kind === 'enemy') {
    if (art && !failed) return <img className="m3-character-img m4-enemy-character-img" src={art} alt={actor.name} onError={() => setFailedSrc(art)} />;
    return <div className={`m3-enemy-art role-${actor.role.toLowerCase()}`}><div className="m3-enemy-head"/><div className="m3-enemy-mask"/><div className="m3-enemy-body"/></div>;
  }

  if (art && !failed) return <img className="m3-character-img" src={art} alt={actor.name} onError={() => setFailedSrc(art)} />;

  const portrait = getGeninAsset(actor.sourceStudent, 'portrait', 'neutral');
  if (portrait && !failed) return <img className="m3-character-img fallback" src={portrait} alt={actor.name} onError={() => setFailedSrc(art)} />;

  return <div className="m3-placeholder-art"><span>{actor.name.slice(0, 1)}</span></div>;
}

function ActivePortrait({ actor }) {
  if (!actor) return null;
  if(actor.aiType==='herb-claimant')return <img src="/images/missions/nao_portrait_neutral_front.png" alt="" className="m31-active-portrait-img"/>;
  if (actor.kind === 'jonin') return <img src={getJoninPortrait()} alt="" className="m31-active-portrait-img"/>;
  if (actor.kind === 'genin') {
    const portrait = getGeninAsset(actor.sourceStudent, 'portrait', 'neutral');
    if (portrait) return <img src={portrait} alt="" className="m31-active-portrait-img"/>;
  }
  return <div className="m31-active-portrait-fallback"><BattleArt actor={actor}/></div>;
}

function Meter({ label, value, max, kind, animate = false }) {
  const pct = max > 0 ? Math.max(0, Math.min(100, Math.round((value / max) * 100))) : 0;
  return <div className={`m3-meter ${kind}`} data-animate={animate}><div className="m3-meter-label"><span>{label}</span><b>{Math.round(value)} / {Math.round(max)}</b></div><div className="m3-meter-track" role="meter" aria-label={label} aria-valuemin={0} aria-valuemax={Math.max(1, max)} aria-valuenow={Math.max(0, Math.min(value, max))}>{kind === 'hp' && <span className="m4-hp-trail" style={{ width: `${pct}%` }}/>}<span className="m4-meter-fill" style={{ width: `${pct}%` }}/></div></div>;
}

function FighterCard({ battle, actor, current, selected, focusable, validTarget, onTarget, frame, entryIndex }) {
  if (frame?.beat.impacts) frame = { ...frame, beat: { ...frame.beat, ...frame.beat.impacts.find(hit => hit.targetId === actor.id) } };
  const ko = actor.hp <= 0 && actor.pose !== 'knockedDown';
  const acting = frame?.beat.actorId === actor.id;
  const impacted = ['impact', 'recover'].includes(frame?.phase) && frame.beat.targetId === actor.id;
  const outcomes = impacted ? outcomeLabels(frame.beat).filter(label => label !== 'MISS') : [];
  const cast = castingReadout(actor, !!frame);
  const reaction = outcomes.length ? outcomes.join(' · ') : reactionLabel(frame?.beat, actor.id, frame?.phase);
  const motion = acting && ['attack', 'miss', 'cast', 'heal', 'control'].includes(frame.beat.type) ? (actor.pose === 'handSign' ? 'channel' : frame.phase === 'impact' ? 'follow-through' : frame.phase) : '';
  const popup = impacted ? frame.beat.type === 'miss' ? 'MISS' : frame.beat.type === 'heal' ? `+${frame.beat.amount}` : frame.beat.damage > 0 ? `-${frame.beat.damage}` : null : null;
  return (
    <button
      type="button"
      className={`m3-fighter ${actor.side} ${current ? 'current' : ''} ${selected ? 'selected-target' : ''} ${focusable ? 'focusable' : ''} ${validTarget ? 'targetable' : ''} ${actor.casting ? 'casting' : ''} ${ko ? 'ko' : ''}`}
      data-actor-id={actor.id}
      data-kind={actor.kind}
      data-summon-id={actor.summonId}
      data-creature={actor.aiType || undefined}
      data-cat-phase={actor.catAI?.phase}
      style={{ '--entry-delay': `${Math.min(entryIndex || 0, 4) * 45 + (actor.side === 'ally' ? 140 : 0)}ms` }}
      onClick={() => focusable && onTarget?.(actor.id)}
      disabled={!focusable}
    >
      <div className="m3-fighter-art">
        {actor.aiType === MUTANT_CAT_ID && <span className="m3-cat-contact-shadow" aria-hidden="true"/>}
        {actor.cloneDecoy&&!ko&&<div className="dv50-decoy" aria-hidden="true"><BattleArt actor={{...actor,pose:'idle'}}/></div>}
        <div className="m4-motion" data-pose={actor.pose} data-motion={motion}><BattleArt actor={actor}/></div>
        {popup && <span key={frame.beat.eventId} className={`m4-combat-popup ${frame.beat.type === 'heal' ? 'heal' : 'damage'}`} aria-hidden="true">{popup}</span>}
        {reaction && <span className="m4-reaction-cue" aria-hidden="true">{reaction}</span>}
        {current && <span className="m3-turn-tag">{actor.side === 'ally' ? 'YOUR TURN' : 'ACTING'}</span>}
        {selected && <span className="m3-target-tag">TARGET</span>}
        {actor.side === 'enemy' && actor.bingoKnown && <span className="m32f-known-tag">BOOK</span>}
      </div>
      <div className="m3-fighter-copy">
        <p className="m3-role">{actor.role}</p>
        <h3>{actor.name}</h3><p className="dv84-formation">{actor.formationBand || 'Front'} band</p>
        {ko ? <p className="m3-ko-label">{actor.aiType ? "Subdued · alive" : "Knocked Out"}</p> : <>
          <Meter label={actor.kind==='puppet'?'Integrity':'HP'} value={actor.hp} max={actor.maxHp} kind="hp" animate={impacted}/>
          {actor.kind!=='puppet'&&<Meter label="Chakra" value={actor.chakra} max={actor.maxChakra} kind="chakra"/>}
          <div className="m3-status-row">
            {actor.aiType && catIntent(actor) && <span className="dv21-intent">{catIntent(actor)}</span>}
            {Object.values(actor.moduleCoatings||{}).map(c=><span key={c.carrier}>{c.carrier} coating · {c.remaining} owner turns</span>)}{actor.puppetShelter&&<span title="Next direct single-target attack: half post-defense damage redirects to the puppet until next owner turn">Shelter Frame · 50%</span>}{actor.braceTurns>0&&<span>Puppet Brace · physical −20%</span>}{actor.toxinCoating&&<span title="Spent on the next compatible attack attempt, even a miss">{actor.toxinCoating.carrier} coating · {actor.toxinCoating.remaining} turns</span>}{actor.disguise&&<span title={`Observer: ${actor.disguise.observerName}`}>Disguise: {actor.disguise.modelName}</span>}{actor.cloneDecoy&&<span title={academyDefenseSummary(actor)}>Clone decoy</span>}{actor.substitutionPrepared&&<span title={academyDefenseSummary(actor)}>Substitution</span>}{actor.footingProtection&&<span title="Blocks one physical Off-Balance application before your next turn; damage and illusions still apply">Footing · 1</span>}{hidden(actor)&&<span>Hidden{actor.ambushOpening?' · Ambush ready':''}</span>}{actor.suppressionMaintenance&&<span>{actor.suppressionMaintenance.signature?`Suppressed +${signatureSuppressionBonus(actor)}${signatureStrained(actor)?' · strained':''} · upkeep 2`:'Suppressing · upkeep2'}</span>}{actor.side==='ally'&&groupConcealmentActive(actor)&&<span>Squad Veil · +{actor.squadConcealment.power} concealment</span>}{actor.side==='ally'&&pulseExposed(actor)&&<span>Signature exposed</span>}{actor.concealmentVeil?.until>Number(actor.conditionTurn||0)&&<span>Veil · +20 Concealment</span>}{actor.predictedCounter?.uses>0&&actor.predictedCounter.until>Number(actor.conditionTurn||0)&&<span>Predicted Counter · Evasion +15</span>}{actor.tacticalAdvance?.uses>0&&actor.tacticalAdvance.until>Number(actor.conditionTurn||0)&&<span>Tactical Advance · Evasion +10</span>}{actor.hunterLocks?.ally?.uses>0&&actor.hunterLocks.ally.until>Number(actor.conditionTurn||0)&&actor.sensoryIntel?.ally?.revealedUntil>Number(actor.conditionTurn||0)&&<span>Hunter’s Lock · {actor.hunterLocks.ally.uses} attacks</span>}{actor.battlefieldSenseBonus>0&&<span>Battlefield Sense · Accuracy/Evasion +10</span>}{actor.coordinatedOpening?.uses>0&&actor.coordinatedOpening.until>Number(actor.conditionTurn||0)&&<span>Coordinated Opening · Accuracy/Crit +15</span>}{actor.sanctuaryWard?.integrity>0&&actor.conditionTurn<actor.sanctuaryWard.until&&<span>Sanctuary · {actor.sanctuaryWard.band} · {actor.sanctuaryWard.integrity} shared</span>}{actor.guarding && <span>Guarding</span>}{conditionRows(actor).slice(0,2).map(s=><span key={s.id} title={`${s.label}: ${s.durationText}`} aria-label={`${s.label}: ${s.durationText}`}>{({'damage-down':'Damage ↓','defense-down':'Defense ↓','accuracy-down':'Accuracy ↓'})[s.id]||s.label} · {s.id==='trauma-guard'?'next hit':s.remaining}</span>)}
            {colonyMarkers(battle,actor).map(m=><span key={m.id} title="Attached support marker only; no unit or turn">{m.label}</span>)}{conditionRows(actor).length>2&&<span title={conditionRows(actor).map(s=>`${s.label}: ${s.id==='trauma-guard'?'next hit':s.remaining}`).join(', ')}>+{conditionRows(actor).length-2} effects</span>}
            {actor.herbalIrritant && <span>Irritated: next attack −20 accuracy</span>}
            {actor.herbIntent && <span>{actor.herbIntent.type==='dressing'?'Next: Field Dressing':'Next: Irritant on '+actor.herbIntent.targetName}</span>}
            {actor.weakened > 0 && <span>{actor.weakenedLabel || 'Disrupted'}</span>}
            {cast && <span className="m33c-cast-status">{cast.text}</span>}
            {actor.reservedChakra > 0 && <span className="m33c-reserved">{actor.reservedChakra} Chakra reserved</span>}
            {actor.bingoKnown && <span>Known Profile</span>}
          </div>
        </>}
      </div>
    </button>
  );
}

function TimelineToken({ entry, active, index }) {
  const [failedPortrait, setFailedPortrait] = useState(null);
  if (!entry) return null;
  if (entry.type === 'cast') {
    return (
      <div className={`m33c-cast-token ${entry.proposed ? 'proposed' : ''}`} title={`${entry.actor.name}: ${entry.label}`}>
        <b>{entry.proposed ? 'Projected Cast' : 'Jutsu Executes'}</b>
        <small>{entry.label}</small>
      </div>
    );
  }

  const actor = entry.actor;
  let portrait = actor.kind === 'jonin' ? getJoninPortrait() : null;
  if (actor.kind === 'genin') portrait = getGeninAsset(actor.sourceStudent, 'portrait', 'neutral');
  return (
    <div className={`m31-turn-token ${actor.side} ${active ? 'active' : ''} ${entry.casting ? 'casting' : ''}`} aria-current={active ? 'step' : undefined} title={entry.casting ? `${actor.name} is casting ${entry.label}` : actor.name}>
      {portrait && failedPortrait !== portrait ? <img src={portrait} alt="" data-enemy-art={actor.kind === 'enemy' || undefined} onError={() => setFailedPortrait(portrait)}/> : <span>{actor.kind === 'jonin' ? 'J' : (actor.role || actor.name).slice(0, 1)}</span>}
      <small>{active ? 'NOW' : index + 1}</small><b className="dv10-token-name">{actor.name}</b>
      {entry.comboRole && <small>{entry.comboRole}</small>}
    </div>
  );
}

function mobileEventType(entry) {
  return entry.type === 'cast' ? (entry.proposed ? 'projected' : 'cast') : 'actor';
}

function MobileTimelineEvent({ entry, position, status, statusLabel }) {
  if (!entry) return <div className="m193-turn-event" data-event-type={status || 'empty'}><small>{position}</small><b>{statusLabel || '—'}</b></div>;
  const type = mobileEventType(entry);
  const cast = type !== 'actor';
  return <div className="m193-turn-event" data-event-type={type} aria-current={position === 'Now' ? 'step' : undefined}>
    <small>{position}{cast ? type === 'projected' ? ' · Projected cast' : ' · Cast' : ''}</small>
    <b>{cast ? entry.label : entry.actor.name}</b>
    {cast && <span>{entry.actor.name}</span>}
    {entry.comboRole && <span className="m193-combo-cue">{entry.comboCue || entry.comboRole}</span>}
  </div>;
}

function MobileFullOrder({ entries, dialogRef }) {
  return <dialog className="m193-order-sheet" ref={dialogRef} aria-labelledby="m193-order-heading">
    <header><h2 id="m193-order-heading">Full turn order</h2><form method="dialog"><button type="submit">Close</button></form></header>
    <ol className="m193-order-list">
      {entries.map((entry, index) => {
        const type = mobileEventType(entry);
        const cast = type !== 'actor';
        return <li key={`${entry.type}-${entry.actor.id}-${index}`} data-event-type={type}>
          <b>{cast ? entry.label : entry.actor.name}</b>
          <span>{cast ? `${entry.actor.name} · ${type === 'projected' ? 'Projected cast' : 'Cast resolves'}` : 'Turn'}</span>
          {entry.comboRole && <small>{entry.comboRole}</small>}
        </li>;
      })}
    </ol>
  </dialog>;
}

function equippedDisplay(actor) {
  const loadout = actor?.kind === 'genin'
    ? actor.sourceStudent?.equipmentLoadout
    : actor?.kind === 'jonin'
      ? actor.jonin?.equipmentLoadout
      : null;
  const labels = loadout ? equipmentLabels(loadout) : [];
  return labels.length ? labels : (actor?.equipment || []);
}

function supplyDisplay(actor) {
  const entries = Object.entries(actor?.supplies || {});
  return entries.length ? entries.map(([kind, amount]) => `${kind} ${amount}`).join(' · ') : 'No projectile supply';
}

function ChakraPulseFindings({ report }) {
  if(!report)return null;
  return <section className="dv50-substitution" aria-label="Chakra Pulse report">
    <strong>Chakra Pulse · {report.radius}</strong>
    {['Confirmed','Probable','Ambiguous'].map(tier=>{
      const contacts=report.contacts.filter(contact=>contact.tier===tier);
      if(!contacts.length)return null;
      return <p key={tier}><b>{tier}:</b> {contacts.map(contact=>tier==='Confirmed'
        ? [contact.name, contact.tile || contact.band].filter(Boolean).join(' · ')
        : tier==='Probable' ? contact.band ? `Movement near ${contact.band}` : 'Movement in the scanned area'
        : 'Uncertain signal').join(' / ')}</p>;
    })}
    {!report.contacts.length&&<p>No reliable signals found.</p>}
  </section>;
}

function MedicalFindings({ patient }) {
  const report = patient?.medicalDiagnosis?.ally;
  if (!report) return null;
  return <details open className="dv10-target-conditions">
    <summary>Chakra Diagnostic · {patient.name}</summary>
    <small>{report.examiner} examined this patient before their turn {report.atTurn + 1}.</small>
    <ul>{report.rows.map(row => <li key={row.label}>
      <b>{row.tier} · {row.label}</b> {row.text}
      {row.options?.length > 0 && <span> · Treatment options: {row.options.join(', ')}</span>}
    </li>)}</ul>
  </details>;
}

function targetMatches(actor, target, targetType, commandId = null, state = null) {
  if (!actor || !target || !targetType) return false;
  const waterAction=techniqueById(commandId);
  if(waterAction?.canonicalWater&&!waterTargetValid(actor,target,waterAction))return false;
  if (state && isBandMovementAction(commandId)) {
    const action = actor.actions?.find(move => move.id === commandId);
    return !!action && (targetType === 'self' ? target.id === actor.id
      : bodyFlickerDestinations(state, actor, action, target.id).length > 0);
  }
  if (state && summonTargetReason(state, actor, commandId, target)) return false;
  const koStabilize = ['kanna-network','kanna-cocoon','stabilizing-salve','emergency-stabilization','field-extraction','chakra-tether-rescue'].includes(commandId) && targetType === 'ally' && target.side === actor.side;
  if (target.hp <= 0 && !koStabilize) return false;
  if(commandId==='chakra-lock-seal')return chakraLockTarget(actor,target);
  if(commandId==='seal-break')return sealBreakChoices(state,actor,target).length>0;
  if(targetType==='any')return toxinTargetValid(actor,target,techniqueById(commandId));
  if (targetType === 'enemy') {const action=techniqueById(commandId);if(!sensoryVisibleTo(actor,target))return false;if(action?.ricochet&&!ricochetPath(state,actor,target))return false;if(action?.effect?.startsWith('sensory-')&&!sensoryTargetValid(actor,target))return false;return target.side !== actor.side&&(!isAdvancedGenjutsu(action)||genjutsuTargetEligible(actor,target))&&(!isBandAttack(action)||bandTargetEligible(actor,action,target))&&!elementalTargetReason(target,action)&&(!['quiet-footfall','call-opening'].includes(action?.effect)||supportTargetValid(actor,target,action,state));}
  if (targetType === 'ally') {
    if (target.side !== actor.side) return false;
    if((commandId?.startsWith('nuri-')||commandId?.startsWith('kanna-')))return !!getActionPreview(state,actor.id,commandId,target.id);
    if(commandId==='smoke-withdrawal')return !!withdrawalPlan(state,actor,target);
    if(commandId==='chakra-tether-rescue')return !!tetherPlan(state,actor,target);
    const action=techniqueById(commandId);if(action&&!supportTargetValid(actor,target,action,state))return false;
    if(commandId==='wake-ally'&&(actor.id===target.id||!hasCondition(target,'sleep')))return false;
    if (commandId === 'protect' && target.id === actor.id) return false;
    return true;
  }
  if (targetType === 'self') {const action=techniqueById(commandId);return target.id===actor.id&&(!action||supportTargetValid(actor,target,action,state));}
  return false;
}

function CastRead({ cast }) {
  if (!cast || cast.handSigns <= 0) return <p className="m33c-cast-read">Hand signs: None · resolves in the current action window.</p>;
  return (
    <>
      <p className="m33c-cast-read">Hand signs: <b>{cast.handSigns}</b> · Hand Sign Speed: <b>{cast.handSignSpeed}</b> · Cast burden: <b>{cast.burden}</b>{cast.delaySteps > 0 ? ` · executes after ${cast.delaySteps} timeline action${cast.delaySteps === 1 ? '' : 's'}` : ' · completes before another action intervenes'}.</p>
      {cast.interruptionRisk && <p className="m33c-risk-read">Interruption risk: {cast.enemiesBefore.map(enemy => enemy.name).join(', ')} can act before this jutsu finishes.</p>}
    </>
  );
}

function ActionPreview({ preview, action, equipped, castProjection }) {
  if (!action) {
    return <section className="m31-preview-panel empty"><p className="m3-eyebrow">Action Preview</p><h3>Choose a move</h3><p>You may also select a battlefield target first, then compare compatible actions without losing that target.</p></section>;
  }

  if (action.targetType === 'self') {
    return (
      <section className="m31-preview-panel empty">
        <p className="m3-eyebrow">Action Preview</p>
        <h3>{action.label}</h3>
        <p>{action.disabledReason || (isBandMovementAction(action) && preview?.supportLabel) || action.description}</p>
        <CastRead cast={castProjection}/>
        {action.element && <p className="m32-element-note">{action.element} Release{action.affinitySynergy ? ' · confirmed affinity synergy' : ''}</p>}
        {action.weaponSkill && <p className="m32-element-note">Weapon handling: {action.weaponSkill}{equipped?.length ? ` · ${equipped.join(' / ')}` : ''}</p>}
        {action.supplyCost && <p className="m32-element-note">Consumes on commit: {action.supplyCost}</p>}
        {!action.disabled && <small>{isBandMovementAction(action) ? 'Confirm the route in Fight to move.' : 'Use Confirm Action when ready.'}</small>}
      </section>
    );
  }

  if (!preview) {
    return (
      <section className="m31-preview-panel empty">
        <p className="m3-eyebrow">Action Preview</p>
        <h3>{action.label}</h3>
        <p>{action.disabledReason || 'Select a valid target to preview the result.'}</p>
        <CastRead cast={castProjection}/>
        {action.element && <p className="m32-element-note">{action.element} Release{action.affinitySynergy ? ' · confirmed affinity synergy' : ''}</p>}
        {action.weaponSkill && <p className="m32-element-note">Weapon handling: {action.weaponSkill}{equipped?.length ? ` · ${equipped.join(' / ')}` : ''}</p>}
        {action.supplyCost && <p className="m32-element-note">Consumes on commit: {action.supplyCost}</p>}
        {!action.disabled && <small>Targets can be selected before or after the move. A valid held target remains selected while you compare other moves.</small>}
      </section>
    );
  }

  return (
    <section className="m31-preview-panel">
      <p className="m3-eyebrow">Action Preview</p>
      <div className="m31-preview-target"><span>Target</span><b>{preview.cover?.name || preview.target.name}</b></div>
      <dl>
        <div><dt>{preview.supportLabel?'Effect':preview.cure?'Removes':preview.healing!=null?'HP restored':'Est. Damage'}</dt><dd className={preview.healing!=null?'good':'damage'}>{preview.supportLabel|| (preview.cure?CONDITIONS[preview.cure]?.label:preview.healing??`${preview.minDamage}–${preview.maxDamage}`)}</dd></div>
        <div><dt>Chakra Cost</dt><dd>{preview.action.cost}</dd></div>
        {chanceRows(preview).map(row=><div key={row.label}><dt>{row.label}</dt><dd className="good">{row.value}</dd></div>)}
        {preview.action.supplyCost && <div><dt>Supply Cost</dt><dd>{preview.action.supplyCost}</dd></div>}
        {preview.element && <div><dt>Element</dt><dd>{preview.element}</dd></div>}
        {preview.action.weaponSkill && <div><dt>Weapon Skill</dt><dd>{preview.action.weaponSkill}</dd></div>}
        {preview.debuffChance != null && <div><dt>Debuff Chance</dt><dd className="status">{preview.debuffChance}%</dd></div>}
      </dl>
      <CastRead cast={castProjection || preview.castProjection}/>
      {preview.target.bingoKnown && <p className="m32f-bingo-read">Bingo Book profile loaded for this enemy type.</p>}
      {preview.affinitySynergy && <p className="m32-affinity-synergy">Confirmed affinity: +power / reduced chakra cost</p>}
      {preview.elementRead && <p className="m32-element-read">Nature Read: {preview.elementRead}</p>}
      {preview.action.weaponSkill && equipped?.length > 0 && <p className="m32-element-read">Equipped: {equipped.join(' · ')}</p>}
      {preview.debuffLabel && <p className="m31-preview-effect">{preview.debuffLabel}</p>}
      <small>{preview.action.supplyCost ? 'Projectile supply is spent when this action is committed, even on a miss. ' : ''}The estimate applies to the selected command. A Genin may occasionally act on instinct. Use Confirm Action when ready.</small>
    </section>
  );
}

function ItemPreview({ preview, item }) {
  if (!item) {
    return <section className="m31-preview-panel empty"><p className="m3-eyebrow">Item Preview</p><h3>Choose an item</h3><p>Select a target first or choose a field item first; a compatible held target will remain selected while you compare items.</p></section>;
  }
  if (!preview) {
    return <section className="m31-preview-panel empty"><p className="m3-eyebrow">Item Preview</p><h3>{item.label}</h3><p>{item.disabledReason || item.description}</p><p className="m32-element-note">Carried: {item.quantity}</p>{!item.disabled && <small>Select a valid {item.targetType}, then confirm to use the item.</small>}</section>;
  }
  return (
    <section className="m31-preview-panel">
      <p className="m3-eyebrow">Item Preview</p>
      <div className="m31-preview-target"><span>Target</span><b>{preview.target.name}</b></div>
      <dl>
        <div><dt>Item</dt><dd>{preview.item.label}</dd></div>
        <div><dt>Carried</dt><dd>{preview.quantity}</dd></div>
        {preview.item.effect === 'heal' && <div><dt>HP Restored</dt><dd className="good">{preview.amount}</dd></div>}
        {preview.item.effect === 'chakra' && <div><dt>Chakra Restored</dt><dd className="good">{preview.amount}</dd></div>}
        {preview.item.effect === 'damage' && <div><dt>Damage</dt><dd className="damage">{preview.amount}</dd></div>}
        {preview.hitChance < 100 && <div><dt>Hit Chance</dt><dd>{preview.hitChance}%</dd></div>}
      </dl>
      <p className="m31-preview-effect">{preview.effectLabel}</p>
      <small>Confirm Action consumes one item.</small>
    </section>
  );
}

function TacticPreview({ preview, action }) {
  if (!action) {
    return <section className="m31-preview-panel empty"><p className="m3-eyebrow">Tactic Preview</p><h3>Choose a tactic</h3><p>You can hold a battlefield target before choosing Analyze or Protect.</p></section>;
  }
  if (action.targetType === 'self') {
    return <section className="m31-preview-panel empty"><p className="m3-eyebrow">Tactic Preview</p><h3>{action.label}</h3><p>{action.disabledReason || action.description}</p><small>Use Confirm Action when ready.</small></section>;
  }
  if (!preview) {
    return <section className="m31-preview-panel empty"><p className="m3-eyebrow">Tactic Preview</p><h3>{action.label}</h3><p>{action.disabledReason || action.description}</p><small>Select a valid target to preview, then confirm.</small></section>;
  }
  return (
    <section className="m31-preview-panel">
      <p className="m3-eyebrow">Tactic Preview</p>
      <div className="m31-preview-target"><span>Target</span><b>{preview.target.name}</b></div>
      <h3>{preview.action.label}</h3>
      <p className="m31-preview-effect">{preview.effectLabel}</p>
      {preview.knownEntry && <p className="m32f-bingo-read">Already recorded: {enemyKnowledgeSummary(preview.knownEntry)}</p>}
      <small>Use Confirm Action when ready.</small>
    </section>
  );
}

function CombatGrowthSummary({ summary }) {
  if (!summary) return <div className="m33a-growth-summary pending"><b>Combat growth</b><span>Recording completed encounter telemetry…</span></div>;
  const projectileText = Object.entries(summary.projectileSpent || {})
    .map(([kind, amount]) => `${amount} ${kind}`)
    .join(' · ');
  return (
    <div className="m33a-growth-summary">
      <b>Combat growth recorded</b>
      <span>{summary.techniqueUses} technique use{summary.techniqueUses === 1 ? '' : 's'} · {summary.itemUses} item use{summary.itemUses === 1 ? '' : 's'} · {summary.tacticUses} tactic use{summary.tacticUses === 1 ? '' : 's'}</span>
      {projectileText && <span>Projectile telemetry: {projectileText}</span>}
      {!!summary.comboDrill?.length && <div role="group" aria-label="Combination Drill">
        {summary.comboDrill.map(({ recipeId, actorIds, pairName, label, drillGain, drillAfter }) => (
          <span key={JSON.stringify([recipeId, ...actorIds])}><strong>{pairName}</strong> · {label} Drill +{drillGain} ({drillAfter}/100)</span>
        ))}
      </div>}
      {!!summary.discoveries?.length && <div>{summary.discoveries.map((entry, index) => <span key={`${entry.actorId}-${entry.to}-${index}`}><strong>{entry.actorName}</strong> gains insight toward {entry.to} ({entry.progress}%){entry.learned ? ' · learned!' : ''}</span>)}</div>}
    </div>
  );
}

function playerCastRead(projection, canSee) {
  if (!projection || !canSee) return projection;
  return {
    ...projection,
    entries: projection.entries.filter(entry => !entry.actor || canSee(entry.actor)),
    enemiesBefore: projection.enemiesBefore.filter(canSee)
  };
}

function playerChartedFrame(frame, canSeeId) {
  if (!frame?.beat || !canSeeId(frame.beat.actorId)) return null;
  const beat = { ...frame.beat };
  if (!canSeeId(beat.targetId)) { beat.targetId = null; delete beat.damage; delete beat.defense; }
  if (beat.impacts) {
    const impacts = beat.impacts.filter(hit => canSeeId(hit.targetId));
    if (impacts.length) beat.impacts = impacts;
    else { delete beat.impacts; delete beat.damage; }
  }
  return { ...frame, beat };
}

function CastWarning({ warning, onCancel, onContinue }) {
  if (!warning) return null;
  const cast = warning.projection;
  return (
    <div className="m33c-warning-backdrop" role="dialog" aria-modal="true" aria-label="Interruption Risk">
      <section className="m33c-warning">
        <p className="m3-eyebrow">Interruption Risk</p>
        <h2>{warning.command.label} will not execute immediately.</h2>
        <p>{warning.actorName} must complete {cast.handSigns} hand sign{cast.handSigns === 1 ? '' : 's'}. The projected execution point comes after {cast.delaySteps} other timeline action{cast.delaySteps === 1 ? '' : 's'}.</p>
        <div className="risk-list">{cast.enemiesBefore.length ? 'Enemies acting first: ' + cast.enemiesBefore.map(enemy => enemy.name).join(', ') : 'Enemies may act before release.'}</div>
        <p>If the caster is hit while forming signs, damage severity, Resolve, Control, jutsu proficiency, and technique complexity determine whether the cast is interrupted. {warning.terrainRequest ? 'You may cancel a pending terrain cast during an allied turn. The Chakra and action spent to start it stay spent.' : 'After you continue, the cast cannot be voluntarily cancelled.'}</p>
        <div className="m33c-warning-actions">
          <button type="button" className="secondary big" onClick={onCancel}>Cancel</button>
          <button type="button" className="primary big" onClick={onContinue}>Continue Casting</button>
        </div>
      </section>
    </div>
  );
}

export default function CombatSandbox({
  run,
  initialCheckpoint = null,
  onCheckpoint,
  onCheckpointClear,
  onClose,
  onAnalyze,
  onCombatComplete,
  practice = null
}) {
  const resumedFromCheckpoint = !!initialCheckpoint?.battle && !practice;
  const [committedBattle, setBattle] = useState(() => {
    if (!run) return null;
    if (initialCheckpoint?.battle) return applyBingoKnowledgeToBattle(advanceEnemies(upgradeCombatRules(initialCheckpoint.battle)), run);
    return applyBingoKnowledgeToBattle(restartCombat(run), run);
  });
  const animation = useCombatAnimation(committedBattle, { opening: !resumedFromCheckpoint && !practice });
  const stageRef = useRef(null);
  const commandNavRef = useRef(null);
  const orderDialogRef = useRef(null);
  const [moveControlHost, setMoveControlHost] = useState(null);
  const [moveModeRevision, resetMoveMode] = useState(0);
  const [menu, setMenu] = useState('Fight');
  const [fightTab, setFightTab] = useState(null);
  const [favoriteOverrides, setFavoriteOverrides] = useState({});
  const [selectedActionId, setSelectedActionId] = useState(practice?.openingAim?.actionId ?? null);
  const [selectedItemId, setSelectedItemId] = useState(null);
  const [selectedTacticId, setSelectedTacticId] = useState(null);
  const [previewTargetId, setPreviewTargetId] = useState(practice?.openingAim?.targetId ?? null);
  const [chartedAreaCenter, setChartedAreaCenter] = useState(null);
  const [medicalPatientId, setMedicalPatientId] = useState(null);
  const [logCollapsed, setLogCollapsed] = useState(true);
  useEffect(() => {const close = () => setLogCollapsed(true);document.addEventListener('dv10-terrain-open', close);return () => document.removeEventListener('dv10-terrain-open', close);}, []);
  const [inspectionReads, setInspectionReads] = useState(() => initialCheckpoint?.inspectionReads || {});
  const inspectionReadsRef = useRef(inspectionReads);
  const [telemetry, setTelemetry] = useState(() => initialCheckpoint?.telemetry || null);
  const [writebackDone, setWritebackDone] = useState(false);
  const [growthSummary, setGrowthSummary] = useState(null);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [castWarning, setCastWarning] = useState(null);
  const [pendingMove, setPendingMove] = useState(() => practice?.openingAim?.moveTo
    ? createChartedMoveDraft(committedBattle, practice.openingAim.moveTo) : null);
  const [moveNotice, setMoveNotice] = useState('');
  const [openingInspection, setOpeningInspection] = useState(practice?.openingInspection ?? null);
  const [inspectMode, setInspectMode] = useState(Boolean(openingInspection));
  const [castRangeView, setCastRangeView] = useState(null);
  const [interruptReturnToken, setInterruptReturnToken] = useState(null);
  const castRangeEntry = castRangeView?.entry;
  const restoreCastFocus = useRef(null);
  const changeInspectMode = useCallback(enabled => {
    setOpeningInspection(null);
    setInspectMode(enabled);
  }, []);
  const [fieldNotice, setFieldNotice] = useState('');
  const moveDraft = useMemo(() => validChartedMoveDraft(committedBattle, pendingMove), [committedBattle, pendingMove]);
  const stagedTurnOrder = useMemo(() => moveDraft?.interruptReturn
    ? getStagedInterruptTurnOrder(committedBattle, moveDraft) : null, [committedBattle, moveDraft]);
  const battle = useMemo(() => previewChartedMoveDraft(committedBattle, moveDraft), [committedBattle, moveDraft]);
  const interruptReturn = useMemo(() => interruptReturnToken
    ? getInterruptRepositionReturn(committedBattle, interruptReturnToken) : null,
  [committedBattle, interruptReturnToken]);
  useEffect(() => {
    if (interruptReturnToken && !interruptReturn) setInterruptReturnToken(null);
  }, [interruptReturnToken, interruptReturn]);
  const resumeInterruptTechnique = castRangeView?.resumeTechniqueId;
  const pendingCastReach = useMemo(() => {
    if (!castRangeEntry || animation.busy) return null;
    return resumeInterruptTechnique ? interruptReturn?.reach ?? null : getTurnOrderCastReach(battle, castRangeEntry);
  }, [battle, castRangeEntry, animation.busy, resumeInterruptTechnique, interruptReturn]);
  const readingBattlefield = inspectMode || !!pendingCastReach;
  const closeCastRange = useCallback(() => setCastRangeView(null), []);
  const canPreviewCast = entry => !inspectMode && !animation.busy && canPreviewTurnOrderCast(battle, entry);
  const previewCast = (entry, button, restoreFocus) => {
    if (castRangeEntry || !canPreviewCast(entry) || !getTurnOrderCastReach(battle, entry)) return false;
    restoreCastFocus.current = restoreFocus || (() => button.focus({preventScroll:true}));
    setCastRangeView({entry});
    return true;
  };
  const returnToInterruptForecast = button => {
    if (readingBattlefield || castRangeEntry || moveDraft || animation.isBusy() || castWarning) return false;
    const next = getInterruptRepositionReturn(committedBattle, interruptReturnToken);
    const restore = () => {
      const control = button.isConnected && button.getClientRects().length ? button
        : stageRef.current?.querySelector('.charted-center');
      control?.focus({preventScroll:true});
      control?.scrollIntoView({block:'nearest', inline:'nearest', behavior:'instant'});
    };
    if (!next) {
      setInterruptReturnToken(null);
      requestAnimationFrame(restore);
      return false;
    }
    restoreCastFocus.current = restore;
    setCastRangeView({entry:next.entry, resumeTechniqueId:next.techniqueId});
    return true;
  };
  useLayoutEffect(() => {
    if (pendingCastReach || !restoreCastFocus.current) return;
    if (castRangeEntry) closeCastRange();
    const restore = restoreCastFocus.current;
    restoreCastFocus.current = null;
    restore();
  }, [pendingCastReach, castRangeEntry, closeCastRange]);

  const readInspection = useCallback((point, subject) => {
    const previous = inspectionReadsRef.current;
    const {ledger, findings} = acknowledgeInspection(previous, battle, point, subject.id);
    if (ledger !== previous) {
      inspectionReadsRef.current = ledger;
      setInspectionReads(ledger);
    }
    return findings;
  }, [battle]);

  const current = battle ? getCurrentActor(battle) : null;
  const currentEquipment = useMemo(() => equippedDisplay(current), [current]);
  const allies = battle?.combatants.filter(c => c.side === 'ally') || [];
  const examinedPatients=allies.filter(ally=>ally.medicalDiagnosis?.ally);
  const chosenPatient=examinedPatients.find(ally=>ally.id===medicalPatientId)||examinedPatients[0];
  const charted = isChartedBattlefield(battle);
  const lanternRun = battle?.chartedBattlefield?.id === 'lantern-run';
  const chartedTurn = charted && current ? (committedBattle.gauge?.turns?.[current.id] ?? current.conditionTurn ?? 0) : null;
  const canSee = actor => !charted || actor.side === 'ally' || chartedVisible(battle, 'ally', actor);
  const enemies = battle?.combatants.filter(c => c.side === 'enemy' && canSee(c)) || [];
  const chartedActors = charted ? [...allies, ...enemies] : [];
  const chartedIds = charted ? new Set(chartedActors.map(actor => actor.id)) : null;
  const actions = useMemo(() => summonMenuActions(current, getAvailableActions(current,battle)), [current,battle]);
  const summonTactic = useMemo(() => chooseSummonTactic(battle), [battle]);
  const items = useMemo(() => battle && current ? getAvailableItems(battle, current.id) : [], [battle, current?.id]);
  const tacticActions = useMemo(() => battle && current ? getAvailableTacticActions(battle, current) : [], [battle, current?.id]);
  const selectedAction = selectedActionId ? actions.find(a => a.id === selectedActionId) || null : null;
  const selectedItem = selectedItemId ? items.find(item => item.id === selectedItemId) || null : null;
  const selectedTactic = selectedTacticId ? tacticActions.find(action => action.id === selectedTacticId) || null : null;

  const fightTabs = useMemo(() => {
    const present = [...new Set(actions.filter(action => action.menu === 'Fight').map(action => action.tab))];
    return [
      ...FIGHT_CATEGORY_ORDER.filter(tab => present.includes(tab)),
      ...present.filter(tab => !FIGHT_CATEGORY_ORDER.includes(tab))
    ];
  }, [actions]);

  const repertoireActions = useMemo(() => actions.filter(action => action.menu === 'Fight'), [actions]);
  const campaignPreferenceKey = charted && !practice ? run?.seed : null;
  const favoriteActorKey = current?.side === 'ally' ? [campaignPreferenceKey || 'session', current.id].join(':') : null;
  const storedFavorites = useMemo(() => campaignPreferenceKey && current?.side === 'ally'
    ? readTechniqueFavorites(techniquePreferenceStorage(), campaignPreferenceKey, current.id) : null,
  [campaignPreferenceKey, current?.id, current?.side]);
  const favoriteIds = favoriteOverrides[favoriteActorKey] ?? storedFavorites ?? defaultTechniqueFavorites(repertoireActions);
  const toggleFavorite = id => {
    if (!favoriteActorKey) return;
    const next = toggleTechniqueFavorite(favoriteIds, id);
    setFavoriteOverrides(previous => ({ ...previous, [favoriteActorKey]: next }));
    if (campaignPreferenceKey) writeTechniqueFavorites(techniquePreferenceStorage(), campaignPreferenceKey, current.id, next);
  };
  const techniqueBrowser = charted && menu === 'Fight';

  const preview = battle && current && selectedAction && !selectedAction.disabled
    ? getActionPreview(battle, current.id, selectedAction.id,
      isBandMovementAction(selectedAction) && selectedAction.targetType === 'self' ? null : previewTargetId,
      { forecast: techniqueBrowser })
    : null;
  const selectedCastProjection = battle && current && selectedAction && !selectedAction.disabled
    ? playerCastRead(getCastProjection(battle, current.id, selectedAction.id), charted ? canSee : null)
    : null;
  const itemPreview = battle && current && selectedItem && !selectedItem.disabled
    ? getItemPreview(battle, current.id, selectedItem.id, previewTargetId)
    : null;
  const tacticPreview = battle && current && selectedTactic && !selectedTactic.disabled
    ? getTacticPreview(battle, run, current.id, selectedTactic.id, previewTargetId)
    : null;

  const timelineEntries = useMemo(() => {
    if (!battle) return [];
    const entries = getTimelineEntries(battle, animation.busy ? null : selectedAction?.id || null, current?.id || null, 11);
    const queued = (battle.queuedFusions || []).filter(record => record.status === 'primed' &&
      battle.combatants.some(actor => actor.id === record.primerId && actor.side === 'ally'))
      .map(record => ({ ...record, label: QUEUED_FUSION_RECIPES[record.recipeId].label }));
    const firestorms = (battle.firestormReservations || []).filter(record => record.status === 'primed')
      .map(record => ({ ...record, label: 'Firestorm Vortex' }));
    return markCombinationTurns(entries, [...queued, ...firestorms]).filter(entry => !charted ||
      !entry.actor || entry.actor.side === 'ally' || chartedVisible(battle, 'ally', entry.actor));
  }, [battle, animation.busy, selectedAction?.id, current?.id, charted]);

  const targetById = targetId => battle?.combatants.find(actor => actor.id === targetId && canSee(actor)) || null;
  const targetIsValid = (targetId, targetType, commandId = null) => {
    const coverPoint = charted && chartedCoverPoint(targetId);
    if (coverPoint) return techniqueBrowser && targetType === 'enemy' && !!commandId &&
      chartedSurveyedTiles(battle, 'ally').has(chartedTileKey(coverPoint)) &&
      !!getActionPreview(battle, current.id, commandId, targetId)?.cover;
    if (!targetMatches(current, targetById(targetId), targetType, commandId, battle)) return false;
    return !charted || menu !== 'Fight' || targetType !== 'enemy' || !commandId ||
      !!getActionPreview(battle, current.id, commandId, targetId);
  };
  const flickerRouteReady = (command, targetId) => !isBandMovementAction(command) ||
    !!getActionPreview(battle, current.id, command.id, command.targetType === 'self' ? null : targetId)?.bodyFlicker;

  const setFlickerDestination = band => {
    setBattle(state => ({ ...state, combatants: state.combatants.map(actor =>
      actor.id === current.id ? { ...actor, bodyFlickerBandChoice: band || undefined } : actor
    ) }));
  };

  const setFlickerTarget = targetId => {
    setPreviewTargetId(targetId || null);
    const destinations = targetId ? bodyFlickerDestinations(battle, current, selectedAction, targetId) : [];
    if (current.bodyFlickerBandChoice && !destinations.includes(current.bodyFlickerBandChoice)) setFlickerDestination(null);
  };

  const keepTargetIfValid = (targetType, commandId = null) => {
    if (!previewTargetId) return;
    if (!targetIsValid(previewTargetId, targetType, commandId)) setPreviewTargetId(null);
  };

  useEffect(() => {
    if (committedBattle && !telemetry) setTelemetry(createCombatTelemetry(run, committedBattle));
  }, [committedBattle, run, telemetry]);

  useEffect(() => {
    if (!committedBattle || committedBattle.winner || !telemetry) return;
    onCheckpoint?.({ battle: committedBattle, telemetry, inspectionReads });
  }, [committedBattle, telemetry, inspectionReads, onCheckpoint]);

  useEffect(() => {
    if (!battle?.winner || !telemetry || writebackDone) return;
    const report = finalizeCombatTelemetry(telemetry, battle);
    if (!report) return;
    const summary = onCombatComplete?.(report) || null;
    setGrowthSummary(summary);
    setWritebackDone(true);
  }, [battle?.winner, telemetry, writebackDone, onCombatComplete]);

  useEffect(() => {
    const opening = practice?.openingAim;
    const aim = opening && opening.actorId === current?.id && opening.turn === chartedTurn ? opening : null;
    setPreviewTargetId(aim?.targetId ?? null);
    setSelectedActionId(aim?.actionId ?? null);
    setSelectedItemId(null);
    setSelectedTacticId(null);
    setCastWarning(null);
    setFieldNotice('');
    setPendingMove(aim?.moveTo ? createChartedMoveDraft(committedBattle, aim.moveTo) : null);
    if (!current || current.side !== 'ally') return;
    const nextTab = fightTabs.includes(fightTab) ? fightTab : fightTabs[0] || null;
    setFightTab(nextTab);
    setMenu('Fight');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [current?.id, chartedTurn]);

  useEffect(() => { setChartedAreaCenter(null); }, [current?.id, selectedActionId]);

  const recordResolution = (kind, beforeState, afterState, actor, command, targetId) => {
    setInterruptReturnToken(null);
    setTelemetry(previous => recordCombatResolution(previous || createCombatTelemetry(run, beforeState), {
      kind,
      beforeState,
      afterState,
      actor,
      command,
      targetId
    }));
  };

  const revealPhoneBattle = () => {
    if (phoneBattle()) stageRef.current?.scrollIntoView({ block: 'start', behavior: 'instant' });
  };

  const clearMoveAim = () => {
    setPreviewTargetId(null);
    setChartedAreaCenter(null);
    setCastWarning(null);
  };

  const prepareCommandPosition = accepts => {
    if (!moveDraft) {
      setMoveNotice('');
      return committedBattle;
    }
    if (!moveDraft.confirmed) {
      setMoveNotice('Confirm or undo the move before using an action.');
      return null;
    }
    const result = resolveChartedMoveDraft(committedBattle, moveDraft);
    setPendingMove(null);
    if (!result.ok || !result.ready || !accepts(result.state, getCurrentActor(result.state))) {
      if (result.ok) {
        if (result.stopped === 'snare' || result.stopped === 'fire' || getCurrentActor(result.state)?.id !== current.id) {
          animation.play(committedBattle, result.state);
        }
        setBattle(result.state);
      }
      clearMoveAim();
      setMoveNotice(!result.ok ? 'That route is no longer available. No action was used.'
        : result.stopped === 'snare' ? 'Wire snare stopped the move. The selected action was not used.'
          : result.stopped === 'fire' ? 'Fire stopped the move. The selected action was not used.'
          : result.stopped ? 'Something blocked the route. The selected action was not used.'
            : 'The selected action is no longer available from here.');
      return null;
    }
    setMoveNotice('');
    return result.state;
  };

  const executeAction = (actionId, targetId = null) => {
    if (animation.isBusy() || !battle || !current || current.side !== 'ally' || battle.winner) return;
    const command = actions.find(action => action.id === actionId) || (actionId.startsWith('firestorm-')?{id:actionId,label:'Firestorm Vortex',category:'Ninjutsu'}:selectedAction);
    if (!command) return;
    if (!flickerRouteReady(command, targetId)) return;
    const beforeState = prepareCommandPosition((state, actor) => {
      const actual = getAvailableActions(actor, state).find(action => action.id === actionId);
      if (!actual || actual.disabled) return false;
      return actual.chartedArea ? chartedAreaPlan(state, actor, actual, chartedPointFromTarget(targetId)).legal
        : !!getActionPreview(state, actor.id, actionId, targetId);
    });
    if (!beforeState) return;
    const actor = getCurrentActor(beforeState);
    const nextState = playerAct(beforeState, actionId, targetId);
    if (nextState === beforeState && (charted || isBandMovementAction(command) || command.chartedArea)) {
      if (beforeState !== committedBattle) setBattle(beforeState);
      clearMoveAim();
      return;
    }
    recordResolution('fight', beforeState, nextState, actor, command, targetId);
    revealPhoneBattle();
    animation.play(beforeState, nextState);
    setBattle(nextState);
    setPreviewTargetId(null);
    setChartedAreaCenter(null);
    if(command.medicalDiagnostic&&nextState.combatants.some(unit=>unit.id===targetId&&unit.medicalDiagnosis?.ally))setMedicalPatientId(targetId);
    setCastWarning(null);
  };

  const act = (actionId, targetId = null, skipWarning = false) => {
    if (animation.isBusy() || !battle || !current || current.side !== 'ally' || battle.winner) return;
    if (moveDraft && !moveDraft.confirmed) {
      setMoveNotice('Confirm or undo the move before using an action.');
      return;
    }
    const command = actions.find(action => action.id === actionId) || selectedAction;
    if (!command) return;
    const projection = playerCastRead(getCastProjection(battle, current.id, actionId), charted ? canSee : null);
    if (!skipWarning && projection?.interruptionRisk) {
      setCastWarning({ actionId, targetId, command, projection, actorName: current.name });
      return;
    }
    executeAction(actionId, targetId);
  };

  const executeTerrainFollowup = (request, command) => {
    if (animation.isBusy() || current?.side !== 'ally' || current.id !== request.actorId || battle.winner) return;
    const next = playerTerrainFollowup(battle, request);
    if (next === battle) return;
    recordResolution('fight', battle, next, current, command, request.targetIds[0]);
    revealPhoneBattle();
    animation.play(battle, next);
    setBattle(next);
    setPreviewTargetId(null);
    setCastWarning(null);
  };

  const castTerrainFollowup = (request, preview, projection) => {
    const command = { ...preview.component, id: request.recipeId, label: preview.recipeLabel || (request.recipeId === 'CJ-002' ? 'Thunder Current' : 'Mudslide Shift') };
    if (projection?.interruptionRisk) {
      setCastWarning({ terrainRequest: request, command, projection, actorName: current.name });
      return;
    }
    executeTerrainFollowup(request, command);
  };

  const cancelTerrainFollowup = actorId => {
    if (animation.isBusy() || current?.side !== 'ally' || battle.winner) return;
    const next = playerCancelTerrainFollowup(battle, actorId);
    if (next === battle) return;
    setBattle(next);
    setPreviewTargetId(null);
  };

  const actQueuedFusion = (action, choice) => {
    if (animation.isBusy() || !battle || current?.side !== 'ally' || battle.winner) return;
    const reservation = action === 'prime' ? choice : activeQueuedFusion(battle, current.id);
    const recipe = QUEUED_FUSION_RECIPES[reservation?.recipeId];
    if (!recipe) return;
    const next = playerQueuedFusion(battle, action, choice);
    if (next === battle) return;
    if (action !== 'cancel') {
      recordResolution('fight', battle, next, current, { id: reservation.recipeId, label: recipe.label, category: 'Ninjutsu' }, reservation.targetIds[0]);
    }
    revealPhoneBattle();
    animation.play(battle, next);
    setBattle(next);
    setPreviewTargetId(null);
    setCastWarning(null);
  };

  const retrieveStorage = item => {
    if(animation.isBusy()||!battle||!current||current.casting||battle.winner)return;
    const before=prepareCommandPosition((state,actor)=>storageRetrievalRows(state,actor).some(row=>row.id===item.id));
    if(!before)return;
    const next=playerRetrieveStorage(before,item.id,{quick:item.quick});if(next===before){if(before!==committedBattle)setBattle(before);return;}
    recordResolution('storage',before,next,current,{id:'retrieve-storage',label:'Retrieve sealed supply',category:'Supplies'},current.id);
    if(!item.quick)animation.play(before,next);
    setBattle(next);setPreviewTargetId(null);
  };

  const useItem = (itemId, targetId) => {
    if (animation.isBusy() || !battle || !current || current.side !== 'ally' || battle.winner) return;
    const command = items.find(item => item.id === itemId) || selectedItem;
    if (!command) return;
    const beforeState = prepareCommandPosition((state, actor) => !!getItemPreview(state, actor.id, itemId, targetId));
    if (!beforeState) return;
    const actor = getCurrentActor(beforeState);
    const nextState = playerUseItem(beforeState, itemId, targetId);
    recordResolution('item', beforeState, nextState, actor, command, targetId);
    revealPhoneBattle();
    animation.play(beforeState, nextState);
    setBattle(nextState);
    setPreviewTargetId(null);
  };

  const useTactic = (actionId, targetId = null) => {
    if (animation.isBusy() || !battle || !current || current.side !== 'ally' || battle.winner) return;
    const command = tacticActions.find(action => action.id === actionId) || selectedTactic;
    if (!command) return;
    const beforeState = prepareCommandPosition((state, actor) =>
      getAvailableTacticActions(state, actor).some(action => action.id === actionId && !action.disabled)
      && (command.targetType === 'self' || (targetMatches(actor,
        state.combatants.find(unit => unit.id === targetId && chartedVisible(state, actor.side, unit)),
        command.targetType, actionId, state))));
    if (!beforeState) return;
    const actor = getCurrentActor(beforeState);
    const result = resolveTacticAction(beforeState, run, actionId, targetId, { day: run?.day });
    if (result.analysis) onAnalyze?.(result.analysis);
    recordResolution('tactic', beforeState, result.state, actor, command, targetId);
    revealPhoneBattle();
    animation.play(beforeState, result.state);
    setBattle(result.state);
    setPreviewTargetId(null);
  };

  const activeCommand = menu === 'Items' ? selectedItem : menu === 'Tactics' ? selectedTactic : selectedAction;
  const gridAction = menu === 'Fight' && selectedAction?.chartedArea ? selectedAction : null;
  const areaPlan = gridAction && chartedAreaCenter
    ? getChartedActionPreview(battle, current.id, gridAction.id, chartedAreaCenter, { forecast: true }) : null;
  // Keep the held enemy for side-by-side positioning decisions. Its estimate
  // and the Confirm Action gate both recalculate from the new position.
  const keepMoveTarget = techniqueBrowser && selectedAction?.targetType === 'enemy' && !gridAction;
  const moveOnMap = destination => {
    if (animation.isBusy() || castWarning || moveDraft?.confirmed) return;
    const draft = createChartedMoveDraft(committedBattle, destination);
    if (!draft) return;
    setInterruptReturnToken(null);
    setPendingMove(draft);
    setMoveNotice('');
    if (!keepMoveTarget) clearMoveAim();
  };
  const stageInterruptMoveOnMap = (range, techniqueId, candidate) => {
    if (!readingBattlefield || animation.isBusy() || castWarning) {
      return {ok:false, reason:'Movement can’t be staged right now.'};
    }
    const staged = stageInterruptReposition(committedBattle, range, techniqueId, candidate, {moveDraft});
    if (!staged.ok) return staged;
    setInterruptReturnToken(null);
    setPendingMove({...staged.draft, interruptReturn:staged.returnToken});
    setMoveNotice('');
    // A successful handoff goes to movement controls, not back to the source report or order dialog.
    restoreCastFocus.current = null;
    closeCastRange();
    changeInspectMode(false);
    return staged;
  };
  const confirmMoveOnMap = () => {
    if (animation.isBusy() || castWarning || !moveDraft || moveDraft.confirmed) return;
    setPendingMove({ ...moveDraft, confirmed: true });
    setMoveNotice('');
  };
  const interactOnMap = (point, objectId) => {
    if (readingBattlefield || !current || current.side !== 'ally' || current.casting || battle.winner ||
        animation.isBusy() || castWarning || (moveDraft && !moveDraft.confirmed)) return;
    const available = state => {
      const check = chartedObjectInteraction(state, current.id, point);
      return check.ok && check.object?.id === objectId;
    };
    if (!available(battle)) return;
    const before = prepareCommandPosition(available);
    if (!before) return;
    const result = interactChartedObject(before, current.id, point, objectId);
    if (result.ok) setInterruptReturnToken(null);
    if (result.ok && result.turnSpent) animation.play(before, result.state);
    if (result.ok || before !== committedBattle) setBattle(result.state);
    setFieldNotice(result.message || result.reason || '');
  };
  const undoMoveOnMap = () => {
    if (animation.isBusy() || castWarning || !moveDraft) return false;
    const token = moveDraft.interruptReturn;
    const canReturn = !!(token && getInterruptRepositionReturn(committedBattle, token));
    setPendingMove(null);
    setInterruptReturnToken(canReturn ? token : null);
    setMoveNotice('Move undone. Movement is available again.');
    if (!token && !keepMoveTarget) clearMoveAim();
    return canReturn;
  };

  const commitActiveCommand = targetId => {
    if (readingBattlefield || !activeCommand || activeCommand.disabled || animation.isBusy() || castWarning || moveDraft && !moveDraft.confirmed) return false;
    if (gridAction) {
      if (!areaPlan?.legal) return false;
      act(gridAction.id, chartedTargetCode(chartedAreaCenter));
      return true;
    }
    if (!flickerRouteReady(activeCommand, targetId)) return false;
    if(isShurikenFan(activeCommand)&&!validFanTargets(battle,current))return false;
    if(isBandAttack(activeCommand)&&!validBandTargets(battle,current,activeCommand))return false;
    if (!targetIsValid(targetId, activeCommand.targetType, activeCommand.id)) return false;
    if (menu === 'Items') useItem(activeCommand.id, targetId);
    else if (menu === 'Tactics') useTactic(activeCommand.id, targetId);
    else act(activeCommand.id, activeCommand.targetType === 'self' ? null : targetId);
    return true;
  };

  const chooseBattleTarget = targetId => {
    const target = targetById(targetId);
    if (!target || !current || current.side !== 'ally' || battle?.winner || animation.isBusy() || castWarning) return;

    if (menu === 'Fight' && isBandMovementAction(activeCommand)) {
      if (activeCommand.targetType === 'ally' && targetIsValid(targetId, 'ally', activeCommand.id)) setFlickerTarget(targetId);
      return;
    }
    if(activeCommand?.chakraShockwave){if(bandTargetEligible(current,activeCommand,target))setPreviewTargetId(targetId);return;}
    if (isBandAttack(activeCommand)) {
      const selected = bandChoices(battle, current, activeCommand);
      if (selected.includes(targetId) && validBandTargets(battle, current, activeCommand, selected)) return;
      if (validBandTargets(battle, current, activeCommand, [targetId])) {
        setBattle(state => chooseBandTargets(state, current.id, activeCommand, [targetId]));
        setPreviewTargetId(targetId);
      }
      return;
    }
    if (isShurikenFan(activeCommand)) {
      const selected = fanChoices(battle, current);
      if (selected.includes(targetId) && validFanTargets(battle, current, selected)) return;
      const withSecond = [targetId, selected[1]];
      const targets = validFanTargets(battle, current, withSecond) ? withSecond : [targetId];
      if (validFanTargets(battle, current, targets)) {
        setBattle(state => chooseFanTargets(state, current.id, targets));
        setPreviewTargetId(targetId);
      }
      return;
    }
    const mobile = phoneBattle();
    if (mobile && activeCommand?.targetType === 'self') return;
    const canCommit = activeCommand && !activeCommand.disabled && targetIsValid(targetId, activeCommand.targetType, activeCommand.id);
    if (!charted && !mobile && previewTargetId === targetId && canCommit) {
      commitActiveCommand(targetId);
      return;
    }

    setPreviewTargetId(targetId);
  };

  const chooseAction = action => {
    if (action.disabled) return;
    const sameAction = menu === 'Fight' && selectedActionId === action.id;
    if (charted) resetMoveMode(n => n + 1);
    if (!charted && !phoneBattle() && sameAction && !isBandMovementAction(action) && !action.chartedArea) {
      if (action.targetType === 'self') {
        act(action.id);
        return;
      }
      if (previewTargetId && targetIsValid(previewTargetId, action.targetType, action.id)) {
        act(action.id, previewTargetId);
        return;
      }
    }

    setMenu('Fight');
    setSelectedActionId(action.id);
    setSelectedItemId(null);
    setSelectedTacticId(null);
    const held = charted ? targetById(previewTargetId) : null;
    if (action.chartedArea) setPreviewTargetId(null);
    else if (isBandAttack(action)) setPreviewTargetId(bandChoices(battle,current,action)[0] || null);
    else if (isShurikenFan(action)) setPreviewTargetId(fanChoices(battle,current)[0] || null);
    // Preserve a public enemy focus for direct comparisons, even when this
    // action cannot hit it. Confirmation still uses the normal validity gate.
    else if (!(charted && action.targetType === 'enemy' && (chartedCoverPoint(previewTargetId) || (held && held.side !== current.side)))) {
      keepTargetIfValid(action.targetType, action.id);
    }
  };

  const chooseItem = item => {
    if (item.disabled) return;
    const sameItem = menu === 'Items' && selectedItemId === item.id;
    if (charted) resetMoveMode(n => n + 1);
    if (!charted && !phoneBattle() && sameItem && previewTargetId && targetIsValid(previewTargetId, item.targetType, item.id)) {
      useItem(item.id, previewTargetId);
      return;
    }

    setMenu('Items');
    setSelectedItemId(item.id);
    setSelectedActionId(null);
    setSelectedTacticId(null);
    keepTargetIfValid(item.targetType, item.id);
  };

  const chooseTactic = action => {
    if (action.disabled) return;
    const sameTactic = menu === 'Tactics' && selectedTacticId === action.id;
    if (charted) resetMoveMode(n => n + 1);
    if (!charted && !phoneBattle() && sameTactic) {
      if (action.targetType === 'self') {
        useTactic(action.id);
        return;
      }
      if (previewTargetId && targetIsValid(previewTargetId, action.targetType, action.id)) {
        useTactic(action.id, previewTargetId);
        return;
      }
    }

    setMenu('Tactics');
    setSelectedTacticId(action.id);
    setSelectedActionId(null);
    setSelectedItemId(null);
    keepTargetIfValid(action.targetType, action.id);
  };

  const chooseFightTab = tab => {
    setMenu('Fight');
    setFightTab(tab);
    setSelectedActionId(null);
    setSelectedItemId(null);
    setSelectedTacticId(null);
  };

  const chooseMenu = label => {
    if (charted && label === menu) { resetMoveMode(n => n + 1); return; }
    setMenu(label);
    if (label === 'Fight') {
      setSelectedItemId(null);
      setSelectedTacticId(null);
      setSelectedActionId(null);
      const activeTab = fightTabs.includes(fightTab) ? fightTab : fightTabs[0] || null;
      if (activeTab !== fightTab) setFightTab(activeTab);
    } else if (label === 'Items') {
      setSelectedActionId(null);
      setSelectedTacticId(null);
      setSelectedItemId(null);
    } else {
      setSelectedActionId(null);
      setSelectedItemId(null);
      setSelectedTacticId(null);
    }
  };

  const replay = () => {
    animation.reset();
    if (!run) return;
    onCheckpointClear?.();
    const nextBattle = applyBingoKnowledgeToBattle(restartCombat(run), run);
    setMenu('Fight');
    setFightTab(null);
    setSelectedActionId(null);
    setSelectedItemId(null);
    setSelectedTacticId(null);
    setPreviewTargetId(null);
    setGrowthSummary(null);
    setWritebackDone(false);
    setCastWarning(null);
    setInterruptReturnToken(null);
    restoreCastFocus.current = null;
    closeCastRange();
    setPendingMove(null);
    setMoveNotice('');
    inspectionReadsRef.current = {};
    setInspectionReads(inspectionReadsRef.current);
    setTelemetry(createCombatTelemetry(run, nextBattle));
    animation.open(nextBattle);
    setBattle(nextBattle);
  };

  if (!run || !battle) {
    return <div className="m3-backdrop"><section className="m3-shell m3-empty"><button className="m3-close" onClick={onClose}>×</button><p className="m3-eyebrow">M3 Combat Sandbox</p><h1>No active squad found.</h1><p>Create or continue a Dawn Village assignment first, then open the combat sandbox again.</p><button className="primary big" onClick={onClose}>Return</button></section></div>;
  }

  const displayedActorId = animation.frame?.beat.actorId || (!animation.busy && !battle.winner ? current?.id : null);
  const highlightedTurn = timelineEntries.findIndex(entry => entry.type === 'actor' && entry.actor.id === displayedActorId);
  const publicFrame = charted ? playerChartedFrame(animation.frame, id => !id || chartedIds.has(id)) : animation.frame;
  const stageMessage = presentationMessage(animation.stage, battle.winner, current && canSee(current) ? current : null);
  const canFocusBattlefield = !animation.busy && !battle.winner && current?.side === 'ally';
  const endedFusion = canFocusBattlefield ? latestQueuedFusionEnd(battle) : null;
  const endedTerrain = canFocusBattlefield && !endedFusion ? latestTerrainFollowupEnd(battle) : null;
  const endedFirestorm = canFocusBattlefield && !endedFusion && !endedTerrain ? latestFirestormEnd(battle) : null;
  const focusedTarget = targetById(previewTargetId);
  const manualCoverPoint = techniqueBrowser && chartedCoverPoint(previewTargetId);
  const manualCover = manualCoverPoint && chartedCoverObject(battle, manualCoverPoint);
  const comparePoint = techniqueBrowser && (chartedAreaCenter || manualCoverPoint || chartedPosition(battle, focusedTarget?.id));
  const aimForTechnique = techniqueBrowser
    ? action => readTechniqueAim(battle, current, action, { target: focusedTarget, point: comparePoint, cover: manualCover },
      (target, candidate) => targetMatches(current, target, candidate.targetType, candidate.id, battle))
    : null;
  const activeTechniqueAim = aimForTechnique?.(selectedAction);
  const focusedSensoryRead = focusedTarget && sensoryBandRead(battle, 'ally', focusedTarget);
  const commandTargetValid = activeCommand && previewTargetId
    ? targetIsValid(previewTargetId, activeCommand.targetType, activeCommand.id)
    : false;
  const fightActions = actions.filter(action => action.menu === 'Fight' && action.tab === fightTab);
  const selfCommand = activeCommand?.targetType === 'self';
  const commandTargetId = selfCommand ? current?.id : previewTargetId;
  const selectedBand = menu === 'Fight' && isBandAttack(activeCommand);
  const selectedFan = menu === 'Fight' && isShurikenFan(activeCommand);
  const dockTarget = preview?.cover ? `Target: ${preview.cover.name} · ${chartedTileLabel(preview.cover.point)}` : gridAction
    ? chartedAreaCenter ? 'Area centered on ' + chartedTileLabel(chartedAreaCenter) : 'Choose a tile on the battlefield'
    : selectedBand
    ? `Targets: ${bandChoices(battle, current, activeCommand).map(id => targetById(id)?.name || 'Choose target').join(', ')}`
    : selectedFan
      ? `Targets: ${fanChoices(battle, current).map(id => targetById(id)?.name || 'Choose target').join(', ')}`
      : focusedTarget ? `Target: ${focusedTarget.name}` : 'Choose a target';
  const confirmReady = !readingBattlefield && activeCommand && !activeCommand.disabled && !castWarning && canFocusBattlefield
    && (!moveDraft || moveDraft.confirmed) &&
    (gridAction ? areaPlan?.legal : flickerRouteReady(activeCommand, previewTargetId) &&
      (!isBandAttack(activeCommand) || validBandTargets(battle, current, activeCommand)) &&
      (!isShurikenFan(activeCommand) || validFanTargets(battle, current)) &&
      targetIsValid(commandTargetId, activeCommand.targetType, activeCommand.id));

  let targetingInstruction = 'Select a fighter first, or choose an action first.';
  if (isBandMovementAction(activeCommand)) targetingInstruction = activeCommand.targetType === 'ally'
    ? 'Choose an ally and an extraction destination, then confirm.'
    : 'Choose a reposition destination, then confirm.';
  else if (activeCommand?.chakraShockwave) targetingInstruction = 'Review affected enemies, then confirm the shockwave.';
  else if (activeCommand?.id === 'stabilizing-salve') targetingInstruction = 'Select a conscious ally to cleanse, or a knocked-out ally to stabilize.';
  else if (activeCommand?.effect === 'tag-volley') targetingInstruction = 'Choose an enemy band to preview everyone in the blast area.';
  else if (activeCommand?.effect === 'static-field') targetingInstruction = 'Choose a formation band to preview exposure on both sides.';
  else if (activeCommand?.targetType === 'self') targetingInstruction = 'Self action selected · click the acting ninja or selected action again to commit.';
  else if (focusedTarget && commandTargetValid) targetingInstruction = `Target held: ${focusedTarget.name} · compare compatible actions or click again to commit.`;
  else if (activeCommand?.targetType === 'ally') targetingInstruction = 'Select a valid ally once to preview · click target or action again to commit.';
  else if(activeCommand?.effect==='seal-break')targetingInstruction='Select a visible recipient, then one eligible effect to break.';
  else if (activeCommand?.targetType === 'any') targetingInstruction = 'Select a visible living unit to assess its current Poison.';
  else if (activeCommand?.targetType === 'enemy') targetingInstruction = 'Select a valid enemy once to preview · click target or action again to commit.';
  else if (focusedTarget) targetingInstruction = `Target held: ${focusedTarget.name} · choose a compatible action.`;
  if (phoneBattle()) {
    if (selfCommand) targetingInstruction = 'Self action selected. Confirm to act.';
    else if (focusedTarget && commandTargetValid) targetingInstruction = `Target held: ${focusedTarget.name}. Confirm to act.`;
    else if (activeCommand?.targetType === 'enemy' || activeCommand?.targetType === 'ally') {
      targetingInstruction = 'Select a valid target to preview, then confirm.';
    }
  }

  const isValidForActiveCommand = actor => !!(activeCommand && (charted
    ? !activeCommand.disabled && targetIsValid(actor.id, activeCommand.targetType, activeCommand.id)
    : targetMatches(current, actor, activeCommand.targetType, activeCommand.id, battle)));
  const techniqueReach = moveDraft && techniqueBrowser && canFocusBattlefield && !current.casting && !castWarning
    ? getDraftTechniqueReach(battle, current, selectedAction, isValidForActiveCommand) : null;
  const visibleFields = activeToolFields(battle).filter(field=>field.kind!=='wire-snare'||
    field.ownerSide==='ally'&&!trapSpent(battle,field,field.boundary));
  const volleyBands = selectedAction?.effect==='tag-volley'?['Front','Mid','Back'].map(band=>
    ({band,target:enemies.find(actor=>(actor.formationBand||'Front')===band&&targetIsValid(actor.id,'enemy',selectedAction.id))})).filter(entry=>entry.target):[];
  const chartedAreaPlans = new Map();
  if (charted && gridAction && !gridAction.disabled && canFocusBattlefield) {
    const { rows, cols } = battle.chartedBattlefield;
    const surveyed = chartedSurveyedTiles(battle, current.side);
    for (let row = 0; row < rows; row++) for (let col = 0; col < cols; col++) {
      const point = { row, col };
      const plan = chartedAreaPlan(battle, current, gridAction, point);
      const key = chartedTileKey(point);
      if (plan.legal || (plan.blocker && surveyed.has(key))) chartedAreaPlans.set(key, plan);
    }
  }
  const areaTargetSelected = actor => menu==='Fight'&&(
    preview?.tagVolleyPlan?.targets.some(entry=>entry.id===actor.id)||preview?.staticField?.targets.some(entry=>entry.id===actor.id));
  const chartedOrder = charted && <MapFirstTurnOrder entries={timelineEntries}
    actor={animation.busy ? (publicFrame?.beat?.actorId
      ? chartedActors.find(actor => actor.id === publicFrame.beat.actorId) : null)
      : canFocusBattlefield ? current : null}
    beat={publicFrame?.beat} resolving={animation.busy} ended={!!battle.winner}
    canPreviewCast={canPreviewCast} onPreviewCast={previewCast} castPreviewActive={!!pendingCastReach}/>;
  const courierExtracted = battle.outcomeReason === 'courier-extracted';

  return (
    <div className="m3-backdrop">
      <main className={`m3-shell m31-shell m4-animated dv10-combat${charted ? ' map-first-hud' : ''}`} data-battle-stage={animation.stage} data-lantern-run={lanternRun || undefined}>
        <header className="m3-header">
          <div className="m3-brand"><Crest size={38}/><div><p className="m3-eyebrow">M3.3C · Combat Sandbox</p><h1>Roadside Interception</h1><p>D-rank field test · 4 vs 3 · Round {battle.round}</p></div></div>
          <div className="m3-header-actions"><span className="m3-sandbox-note">HAND SIGNS · CAST TIMELINE · INTERRUPTIONS{resumedFromCheckpoint ? ' · AUTOSAVE RESTORED' : ''}</span><button className="m3-close" onClick={onClose}>×</button></div>
        </header>

        {charted ? (lanternRun ? <aside className="lantern-run-rail" aria-label="Escort and turn order">
          <LanternRunObjectives battle={committedBattle}/>{chartedOrder}
        </aside> : chartedOrder)
          : <>
        <section className="m31-turn-order m33c-timeline" aria-label="Projected action timeline">
          <span>{animation.busy ? 'Upcoming · Resolving' : 'Action Timeline'}</span>
          <div className="m193-desktop-timeline">{timelineEntries.map((entry, index) => <TimelineToken key={`${entry.type}-${entry.actor.id}-${entry.label || ''}-${index}`} entry={entry} active={!animation.busy && index === highlightedTurn} index={index}/>)}</div>
          <section className="m193-turn-summary" aria-label="Current and next turn">
            <MobileTimelineEvent position="Now" entry={!animation.busy && !battle.winner ? timelineEntries[0] : null}
              status={animation.busy ? 'resolving' : battle.winner ? 'complete' : null}
              statusLabel={animation.busy ? 'Resolving…' : battle.winner ? 'Battle complete' : null}/>
            <MobileTimelineEvent position="Next" entry={battle.winner ? null : timelineEntries[animation.busy ? 0 : 1]}/>
            <button type="button" className="m193-full-order" disabled={battle.winner || !timelineEntries.length}
              aria-haspopup="dialog" onClick={() => orderDialogRef.current?.showModal()}>Full Order</button>
          </section>
        </section>
        <MobileFullOrder entries={battle.winner ? [] : timelineEntries} dialogRef={orderDialogRef}/>
        </>}

        <section className="m3-playtest-banner"><b>M3.3C:</b> jutsu with longer hand-sign sequences now reserve Chakra and execute later on the action timeline. Enemy turns before completion create interruption risk; once committed, casting cannot be voluntarily cancelled.</section>

        {allies.filter(a=>a.summonId==='SUM-024'&&a.hp>0).map(dog=><fieldset key={dog.id} className="dv50-substitution" disabled={!canFocusBattlefield || !!pendingCastReach}><legend>{dog.name} · Hounding Rush</legend><label><input type="checkbox" checked={!!dog.summonReactions?.houndingRetreat} onChange={e=>setBattle(s=>chooseKageoRetreat(s,dog.id,e.target.checked))}/>Retreat one band after attacking Marked Prey,if legal</label><small>Pack Momentum: another conscious ally’s first direct damaging hit on Marked Prey advances15 gauge points between Kageo turns,subject to shared cap.</small></fieldset>)}
        {allies.filter(a=>a.summonId==='SUM-009'&&a.hp>0).map(moro=><fieldset key={moro.id} className="dv50-substitution" disabled={!canFocusBattlefield || !!pendingCastReach}>
          <legend>{moro.name} · Optional Shed Skin</legend>
          <label><input type="checkbox" checked={!!moro.summonReactions?.shedSkin} onChange={e=>setBattle(s=>chooseMoroReactions(s,moro.id,{shedSkin:e.target.checked}))}/>Enable Shed Skin · 5 Chakra · cooldown 3 own turns</label>
          <label><input type="checkbox" checked={!!moro.summonReactions?.shedRetreat} onChange={e=>setBattle(s=>chooseMoroReactions(s,moro.id,{shedRetreat:e.target.checked}))}/>Retreat one band if the incoming effect fails</label>
          <small>Applies to the next eligible direct attack or restraint while enabled. No area defense or cleanse.</small>
        </fieldset>)}
        {allies.filter(a=>a.summonId==='SUM-018'&&a.hp>0).map(roku=><fieldset key={roku.id} className="dv50-substitution" disabled={!canFocusBattlefield || !!pendingCastReach}>
          <legend>{roku.name} · Optional reactions</legend>
          <label><input type="checkbox" checked={!!roku.summonReactions?.intercept} onChange={e=>setBattle(s=>chooseRokuReactions(s,roku.id,{intercept:e.target.checked}))}/>Guardstaff Intercept · 3 Chakra · cooldown 2 Roku turns</label>
          <label><input type="checkbox" checked={!!roku.summonReactions?.riposte} onChange={e=>setBattle(s=>chooseRokuReactions(s,roku.id,{riposte:e.target.checked}))}/>Staff Riposte · 2 Chakra · cooldown 2 Roku turns</label>
          <small>Intercept: another conscious same-band ally, direct Contact only. Riposte: after a Contact miss against Roku, Reach Power 8 / Accuracy 88. No counter chains. Enabled reactions spend Chakra only when triggered.</small>
        </fieldset>)}
        <div className={`m3-combat-layout ${logCollapsed ? 'm31-log-collapsed' : ''}`}>
          <section className="m3-battlefield" data-encounter={battle.missionEncounter?.kind} data-charted-battlefield={charted || undefined} ref={stageRef} aria-busy={animation.busy}>
            <div className="dv10-combat-tools">{wallRows(battle).map(w=><span key={`${w.side}:${w.band}`} title="One shared band pool; moving into/out of the band changes protection">{w.side} {w.band} · {wallName(w)} {Math.round(w.integrity)}</span>)}
              <SteamZoneChips battle={battle}/>
              <FirestormZoneChips battle={battle}/>
              {activeStaticFields(battle).map(field=><span key={field.id} title="Both sides exposed on entry or turn start">Static Field · {field.band}</span>)}
              <div id="dv10-terrain-slot"/>
              {practice && <><button type="button" onClick={practice.onReset}>Reset Practice</button>
                {practice.hint}</>}
              <button type="button" aria-expanded={!logCollapsed} onClick={() => {stageRef.current?.querySelector('.m7-preview')?.removeAttribute('open');setLogCollapsed(v=>!v);}}>Battle Log</button><button type="button" onClick={onClose}>{practice ? "Exit Practice" : battle.missionEncounter ? "Pause & Return to Mission" : "Return to Hub"}</button>
              {canFocusBattlefield && <button type="button" className="m193-mobile-shortcut" onClick={() => commandNavRef.current?.scrollIntoView({block:'start', behavior:'instant'})}>Moves</button>}
            </div>
            {charted ? <ChartedBattlefield
              battle={battle} committedBattle={committedBattle} actors={chartedActors} currentId={displayedActorId || current?.id} busy={animation.busy}
              inspectMode={inspectMode} onReadInspection={readInspection} openingInspection={openingInspection} onInspectModeChange={changeInspectMode}
              pendingCastReach={pendingCastReach} onClosePendingCastReach={closeCastRange}
              onStageInterruptMove={stageInterruptMoveOnMap}
              onReturnInterruptForecast={interruptReturn && !moveDraft ? returnToInterruptForecast : undefined}
              resumeInterruptTechnique={resumeInterruptTechnique}
              onInteract={interactOnMap} fieldNotice={fieldNotice}
              coverImpact={preview?.cover || activeTechniqueAim?.blocker} coverBlocksSight={activeTechniqueAim?.kind === 'blocked'}
              coverTargetOk={id => !!selectedAction && targetIsValid(id, selectedAction.targetType, selectedAction.id)}
              onCoverTarget={id => { if (!inspectMode) { setPreviewTargetId(id); setChartedAreaCenter(null); } }}
              canAct={canFocusBattlefield && !current?.casting && !castWarning} art={actor => <BattleArt actor={animation.actor(actor)} charted/>}
              targetId={previewTargetId} targetOk={isValidForActiveCommand} onTarget={chooseBattleTarget}
              moves={current ? chartedMoves(committedBattle, current.id) : undefined} onMove={moveOnMap}
              moveDraft={moveDraft} moveNotice={moveNotice} onConfirmMove={confirmMoveOnMap} onUndoMove={undoMoveOnMap}
              stagedTurnOrder={stagedTurnOrder}
              moveControlHost={moveControlHost} moveModeRevision={moveModeRevision}
              turnPortrait={canFocusBattlefield ? <ActivePortrait key={current.id} actor={current}/> : null}
              turnEquipment={currentEquipment} turnSupply={current ? supplyDisplay(current) : ''}
              command={activeCommand} techniqueReach={techniqueReach} areaCenter={chartedAreaCenter} areaPlan={areaPlan} areaPlans={chartedAreaPlans}
              onArea={point => { setPreviewTargetId(null); setChartedAreaCenter(point); }}
              displacement={(activeCommand?.chartedPush || activeCommand?.chartedPull) ? preview?.displacement : null}
              previewDisplacement={(activeCommand?.chartedPush || activeCommand?.chartedPull) && !gridAction
                ? actor => getActionPreview(battle, current.id, activeCommand.id, actor.id)?.displacement : null}
              actionSummary={gridAction ? areaPlan?.legal ? areaPlan.tiles.length + ' tiles in the effect area.' : gridAction.description : activeCommand?.label}
              resumed={resumedFromCheckpoint} returnToCommands={() => {
                if (phoneBattle()) commandNavRef.current?.scrollIntoView({ block: 'center', behavior: 'instant' });
              }}/>: <>
            <div className="m3-side-label"><span>Opposition</span><small>{targetingInstruction}</small></div>
            <div className="m3-fighter-row enemies">
              {enemies.map((actor, index) => <FighterCard battle={battle} entryIndex={index} key={actor.id} actor={animation.actor(actor)} frame={animation.frame} current={displayedActorId === actor.id} selected={menu==='Fight'&&isBandAttack(selectedAction)?bandChoices(battle,current,selectedAction).includes(actor.id):menu==='Fight'&&isShurikenFan(selectedAction)?fanChoices(battle,current).includes(actor.id):areaTargetSelected(actor)||previewTargetId === actor.id} focusable={canFocusBattlefield && actor.hp > 0} validTarget={isValidForActiveCommand(actor)} onTarget={chooseBattleTarget}/>) }
            </div>

            <div className="m3-field-divider"><span>ROAD</span></div>

            <div className="m3-side-label"><span>Squad {run.squadNumber}</span><small>{targetingInstruction}</small></div>
            <div className="m3-fighter-row allies">
              {allies.map((actor, index) => <FighterCard battle={battle} entryIndex={index} key={actor.id} actor={animation.actor(actor)} frame={animation.frame} current={displayedActorId === actor.id} selected={menu==='Fight'&&isBandAttack(selectedAction)?bandChoices(battle,current,selectedAction).includes(actor.id):menu==='Fight'&&isShurikenFan(selectedAction)?fanChoices(battle,current).includes(actor.id):areaTargetSelected(actor)||previewTargetId === actor.id} focusable={canFocusBattlefield && (actor.hp > 0 || isValidForActiveCommand(actor))} validTarget={isValidForActiveCommand(actor)} onTarget={chooseBattleTarget}/>) }
            </div>
            </>}
            <CombatAnimationEffects frame={publicFrame} stageRef={stageRef} reduced={animation.reduced}/>
            <CombatActionBanner frame={publicFrame} actors={charted ? chartedActors : battle.combatants} stageMessage={stageMessage}/>
          </section>

          <aside className={`m3-log-panel ${logCollapsed ? 'collapsed' : ''}`}>
            <div className="m3-log-title"><p className="m3-eyebrow">Battle Log</p><span>Round {battle.round}</span></div>
            {!logCollapsed && <div className="m3-log">{chartedPlayerLog(battle).map((line, index) => <p key={`${index}-${line}`}>{line}</p>)}</div>}
            <button className="m31-log-toggle" type="button" onClick={() => setLogCollapsed(value => !value)}>{logCollapsed ? 'Show Log' : 'Collapse'}</button>
          </aside>
        </div>

        {lanternRun && <LanternRunNotes/>}

        {!animation.busy && !battle.winner && current?.side === 'ally' && <section className="m31-command-panel" inert={readingBattlefield || undefined}>
          <aside className="m31-active-unit">
            <ActivePortrait actor={current}/>
            <div>
              <p className="m3-eyebrow">Active Unit</p>
              <h2>{current.name}</h2>
              <p>{current.kind === 'summon' ? current.role : current.kind === 'jonin' ? 'Jonin' : `${current.coreTrait} · Genin`}</p>
              <Meter label="HP" value={current.hp} max={current.maxHp} kind="hp"/>
              <Meter label="Chakra" value={current.chakra} max={current.maxChakra} kind="chakra"/>
              <p className="m32-equipment">Affinity: {current.affinityKnown ? current.affinity : 'Untested'}<br/>Hand Sign Speed: {Math.round(current.handSignSpeed || 0)}<br/>Equipped: {currentEquipment.join(', ') || 'None'}<br/>Supply: {supplyDisplay(current)}</p>
              {focusedTarget && <p className="m32f-held-target"><b>Held target:</b> {focusedTarget.name}{commandTargetValid ? ' · valid' : activeCommand ? ' · not valid for current selection' : ''}</p>}
            </div>
          </aside>

          <div className="m31-command-center" data-technique-browser={techniqueBrowser || undefined}>
            <nav className="m31-main-nav" aria-label="Combat commands" ref={commandNavRef}>
              {charted && <span className="map-first-move-slot" ref={setMoveControlHost}/>}
              {['Fight','Items','Tactics'].map(label=><button key={label} type="button" aria-pressed={menu===label}
                className={menu===label?'active':''} onClick={()=>chooseMenu(label)}>
                {charted && <MapGlyph kind={label==='Fight'?'techniques':label.toLowerCase()}/>}
                {charted && label==='Fight' ? 'Techniques' : label}
              </button>)}
            </nav>
            <button type="button" className="m193-mobile-shortcut m193-return-targets" onClick={revealPhoneBattle}>Battlefield</button>
            {menu==='Fight'&&!techniqueBrowser&&<nav className="m31-subtabs" aria-label="Fight disciplines">{fightTabs.map(tab=><button key={tab} type="button" aria-pressed={fightTab===tab} className={fightTab===tab?'active':''} onClick={()=>chooseFightTab(tab)}>{tab}</button>)}</nav>}
            {hasSummonTactics(current)&&<div className="dv89-tactical-choice"><button type="button" disabled={!summonTactic||animation.busy} onClick={()=>{if(!summonTactic)return;setMenu('Fight');setFightTab('Summon');setSelectedActionId(summonTactic.actionId);setSelectedItemId(null);setSelectedTacticId(null);setPreviewTargetId(summonTactic.targetId);}}>Tactical choice</button><span>{summonTactic?`${summonTactic.label} → ${summonTactic.targetName}. ${summonTactic.reason} Confirm to act.`:'No tactical choice available.'}</span></div>}
            <div className="dv10-command-content">
              {techniqueBrowser ? <MapFirstTechniqueBrowser key={current.id}
                actions={repertoireActions} disciplines={fightTabs} favoriteIds={favoriteIds} selectedId={selectedActionId}
                aimLabel={comparePoint ? chartedTileLabel(comparePoint) : null} readAim={aimForTechnique}
                onSelect={chooseAction} onToggleFavorite={toggleFavorite}/>
              : <div className="m31-action-list" aria-label={`${menu} choices`}>
              {(menu==='Fight'?fightActions:menu==='Items'?items:tacticActions).map(command=><button key={command.id} type="button" disabled={command.disabled} title={command.disabledReason||''} className={activeCommand?.id===command.id?'active':''} aria-pressed={activeCommand?.id===command.id} onClick={()=>menu==='Fight'?chooseAction(command):menu==='Items'?chooseItem(command):chooseTactic(command)}>
                {charted && <MapGlyph kind={menu === 'Fight' ? command.tab === 'Taijutsu' ? 'fist' :
                  command.tab === 'Ninjutsu' ? 'wind' : command.tab === 'Special' ? 'special' : 'techniques' : menu.toLowerCase()}/>}
                <span><b>{command.label}</b><small>{command.disabledReason||(command.oncePerEncounter?'Once per encounter':command.cooldown?`${command.cooldown} own-turn cooldown`:command.type||command.category)}</small></span><em>{menu==='Items'?`×${command.quantity}`:command.supplyCost||`${command.cost||0} chakra`}</em></button>)}
              {menu==='Fight'&&!fightActions.length&&<p>This ninja has no learned actions in this category.</p>}
              {menu==='Items'&&storageRetrievalRows(battle,current).length>0&&<section aria-label="Sealed supplies"><p>Retrieve from your seal first. Using the item still costs an action.</p>{storageRetrievalRows(battle,current).map(item=><button key={item.id} disabled={animation.busy||!!current.casting} onClick={()=>retrieveStorage(item)}>{item.label} ×{item.quantity} · {item.quick?'Quick retrieval (once this turn)':'Retrieve (uses action)'}</button>)}</section>}
              {menu==='Items'&&!items.length&&<p>No field items available.</p>}
              {menu==='Tactics'&&<button type="button" disabled><span><b>Flee</b><small>Retreat is not yet available.</small></span></button>}
            </div>}
            <section className={`dv10-command-inspector${techniqueBrowser ? ' repertoire-folio' : ''}`} aria-label="Selected command details">
              <div className="dv10-command-heading"><div><h3>{activeCommand?.label||(techniqueBrowser ? 'Technique Details' : 'Choose an action')}</h3><small>{activeCommand?.category||activeCommand?.type}{techniqueBrowser && activeCommand?.rank ? ' · Rank ' + activeCommand.rank : ''}</small></div>{current.kind==='summon'&&activeCommand&&<button type="button" className="dv12-open" onClick={()=>setDetailsOpen(true)}>View Details</button>}</div>
              {techniqueBrowser && <MapFirstFolio action={selectedAction} preview={preview} aim={activeTechniqueAim}
                areaTargets={areaPlan?.legal ? areaPlan.targets : null}
                areaTile={chartedAreaCenter ? chartedTileLabel(chartedAreaCenter) : null}/>}
              {activeCommand&&!techniqueBrowser&&<div className="dv10-facts">
                <div><small>{menu==='Items'?'Carried':'Chakra'}</small><strong>{menu==='Items'?selectedItem.quantity:isBandMovementAction(activeCommand)?preview?.action.cost??activeCommand.cost??0:activeCommand.cost||0}</strong></div>
                {menu==='Fight'&&preview&&<><div><small>{preview.supportLabel?'Effect':preview.cure?'Removes':preview.healing!=null?'HP restored':'Est. Damage'}</small><strong className="damage">{preview.supportLabel|| (preview.cure?CONDITIONS[preview.cure]?.label:preview.healing??`${preview.minDamage}–${preview.maxDamage}`)}</strong></div>{preview.followUpTargetId&&<div><small>Strike damage</small><strong className="damage">{preview.minDamage}–{preview.maxDamage}</strong></div>}{chanceRows(preview).map(row=><div key={row.label}><small>{row.label}</small><strong className="good">{row.value}</strong></div>)}</>}
                {menu==='Items'&&itemPreview?.amount!=null&&<div><small>{itemPreview.item.effect==='heal'?'HP Restored':itemPreview.item.effect==='chakra'?'Chakra Restored':'Amount'}</small><strong>{itemPreview.amount}</strong></div>}
                {current.kind==='summon'&&<div><small>Range</small><strong>{summonRange(activeCommand)}</strong></div>}
                {activeCommand.supplyCost&&<div><small>Supply</small><strong>{activeCommand.supplyCost}</strong></div>}
                {activeCommand.oncePerEncounter&&<div><small>Limit</small><strong>Once per encounter</strong></div>}{activeCommand.cooldown>0&&<div><small>Cooldown</small><strong>{activeCommand.cooldown} own turns</strong></div>}{preview?.debuffLabel&&<div><small>Condition</small><strong>{preview.debuffLabel}</strong></div>}{activeCommand.element&&<div><small>Element</small><strong>{activeCommand.element}</strong></div>}
              </div>}
              {techniqueBrowser && activeCommand && (preview?.supportLabel || preview?.healing != null || preview?.cure ||
                preview?.debuffLabel || preview?.applicationChance != null || activeCommand.supplyCost || activeCommand.cooldown > 0 || activeCommand.oncePerEncounter) &&
                <div className="folio-supplement">
                  {preview?.supportLabel && <span>{preview.supportLabel}</span>}
                  {preview?.healing != null && <span>HP restored: {preview.healing}</span>}
                  {preview?.cure && <span>Removes: {CONDITIONS[preview.cure]?.label || preview.cure}</span>}
                  {preview?.debuffLabel && <span>{preview.debuffLabel}</span>}
                  {preview?.applicationChance != null && chanceRows(preview).map(row =>
                    <span key={row.label}>{row.label}: {row.value}</span>)}
                  {activeCommand.supplyCost && <span>Supply: {activeCommand.supplyCost}</span>}
                  {activeCommand.cooldown > 0 && <span>Cooldown: {activeCommand.cooldown} own turns</span>}
                  {activeCommand.oncePerEncounter && <span>Once per encounter</span>}
                </div>}
              {menu === 'Fight' && isBandMovementAction(selectedAction) && (
                <BodyFlickerControls battle={battle} actor={current} action={selectedAction} targetId={previewTargetId} preview={preview}
                  disabled={animation.busy || !!current.casting || selectedAction.disabled} onTarget={setFlickerTarget}
                  onDestination={setFlickerDestination}/>
              )}
              {menu==='Fight'&&selectedAction?.id==='retreating-kick'&&<label>
                <input type="checkbox" checked={current.retreatAfterKick===true} disabled={animation.busy||!!current.casting}
                  onChange={event=>{const retreatAfterKick=event.target.checked;setBattle(s=>({...s,combatants:s.combatants.map(a=>a.id===current.id?{...a,retreatAfterKick}:a)}));}}/>
                Retreat one band after a damaging hit
              </label>}
              {menu==='Fight'&&selectedAction?.senbonDisruption&&<fieldset disabled={animation.busy||!!current.casting}><legend>Choose {selectedAction.senbonDisruption==='eight'?'two different disruptions':'disruption'} before attacking</legend>{senbonOptions(selectedAction).map(k=>{const xs=senbonChoices(current,selectedAction),checked=xs.includes(k),multiple=selectedAction.senbonDisruption==='eight';return <label key={k}><input type={multiple?'checkbox':'radio'} name="senbon-disruption" checked={checked} disabled={multiple&&!checked&&xs.length>=2} onChange={()=>{const actionId=selectedAction.id,next=multiple?(checked?xs.filter(x=>x!==k):[...xs,k]):[k];setBattle(s=>({...s,combatants:s.combatants.map(a=>a.id===current.id?{...a,senbonSelections:{...a.senbonSelections,[actionId]:next}}:a)}));}}/>{k==='leg'?'Leg: Slow −20%':k==='arm'?'Arm: Damage Down −10%':SENBON_EFFECTS[k].label}</label>;})}<small>Two target turns. Application checks occur after a landed hit.</small></fieldset>}
              {menu==='Fight'&&selectedAction?.effect==='chakra-thread'&&<label>Chakra Thread interaction <select disabled={animation.busy||!!current.casting} value={JSON.stringify(threadPlan(battle,current)?{objectId:threadPlan(battle,current).objectId,interactionId:threadPlan(battle,current).interactionId}:null)} onChange={e=>{const threadChoice=JSON.parse(e.target.value);setBattle(s=>({...s,combatants:s.combatants.map(a=>a.id===current.id?{...a,threadChoice}:a)}));}}>{threadOptions(battle,current).map(o=><option key={`${o.objectId}:${o.interactionId}`} value={JSON.stringify({objectId:o.objectId,interactionId:o.interactionId})}>{o.label}</option>)}</select></label>}
              {menu==='Fight'&&selectedAction?.effect==='puppet-step'&&<label>Puppet destination <select disabled={animation.busy||!!current.casting} value={current.puppetBandChoice||((activePuppet(battle,current)?.formationBand||'Front')==='Front'?'Mid':'Front')} onChange={e=>{const band=e.target.value;setBattle(s=>({...s,combatants:s.combatants.map(a=>a.id===current.id?{...a,puppetBandChoice:band}:a)}));}}><option value=''>Choose band</option>{['Front','Mid','Back'].map(b=><option key={b} disabled={!puppetStepPlan(battle,current,{committedPuppetBand:b})}>{b}</option>)}</select></label>}
              {menu==='Fight'&&selectedAction?.effect==='stealth-entry'&&<label>Blindspot destination <select disabled={animation.busy||!!current.casting} value={blindspotBand(current)} onChange={e=>{const band=e.target.value;setBattle(s=>({...s,combatants:s.combatants.map(a=>a.id===current.id?{...a,blindspotBandChoice:band}:a)}));}}>{['Front','Mid','Back'].map(b=><option key={b} disabled={!blindspotPlan(battle,current,{committedBlindspotBand:b})}>{b}{b===(current.formationBand||'Front')?' (stay)':''}</option>)}</select></label>}
              {menu==='Fight'&&selectedAction?.groupConcealment&&<label>Veil coverage <select disabled={animation.busy||!!current.casting} value={squadVeilChoice(current)}
                onChange={event=>{const mode=event.target.value;setBattle(state=>({...state,combatants:state.combatants.map(member=>member.id===current.id?{...member,squadVeilChoice:mode}:member)}));}}>
                <option value="solo">Self</option><option value="nearby">Self and nearby squad</option>
              </select></label>}
              {menu==='Fight'&&current.suppressionMaintenance?.signature&&strainsSignature(selectedAction)&&
                <p className="dv10-command-warning">This technique temporarily weakens your signature suppression.</p>}
              {menu==='Fight'&&groupConcealmentActive(current)&&breaksSquadVeil(selectedAction)&&
                <p className="dv10-command-warning">This action breaks your own veil coverage.</p>}
              {current.suppressionMaintenance&&<button type="button" disabled={animation.busy} onClick={()=>setBattle(s=>releaseSuppression(s,current.id))}>End Chakra Suppression · no action</button>}
              {menu==='Fight'&&selectedAction?.effect==='frog-transport'&&<fieldset><legend>Great Leap Transport</legend><label>Destination <select value={frogDestination(current)} disabled={animation.busy||!!current.casting} onChange={e=>{const to=e.target.value;setBattle(s=>({...s,combatants:s.combatants.map(a=>a.id===current.id?{...a,frogDestination:to}:a)}));}}>{['Front','Mid','Back'].map(b=><option key={b} disabled={b===(current.formationBand||'Front')}>{b}</option>)}</select></label><p>Choose up to two passengers in Buntao’s band.</p><button type="button" disabled={animation.busy||!!current.casting} onClick={()=>setBattle(s=>({...s,combatants:s.combatants.map(a=>a.id===current.id?{...a,frogPassengerIds:[]}:a)}))}>Clear passengers</button>{frogPassengers(battle,current).map(t=>{const ids=current.frogPassengerIds||[],checked=ids.includes(t.id);return <label key={t.id}><input type="checkbox" checked={checked} disabled={animation.busy||!!current.casting||!checked&&ids.length>=2} onChange={()=>setBattle(s=>({...s,combatants:s.combatants.map(a=>a.id===current.id?{...a,frogPassengerIds:checked?ids.filter(id=>id!==t.id):[...ids,t.id]}:a)}))}/>{t.name}</label>;})}</fieldset>}
              {menu==='Fight'&&selectedAction?.effect==='gust-step'&&<label>Gust Step destination <select disabled={animation.busy||!!current.casting} value={gustStepBand(current)} onChange={e=>{const band=e.target.value;setBattle(s=>({...s,combatants:s.combatants.map(a=>a.id===current.id?{...a,gustStepBandChoice:band}:a)}));}}>{['Front','Mid','Back'].map(b=><option key={b} disabled={!gustStepPlan(battle,current,{committedGustBand:b})}>{b}</option>)}</select></label>}
              {menu==='Fight'&&selectedAction?.adjacentBands&&<label>{selectedAction.label} bands <select disabled={animation.busy||!!current.casting} value={bandPairChoice(current,selectedAction).join('+')} onChange={e=>{const pair=e.target.value,id=selectedAction.id;setBattle(s=>({...s,combatants:s.combatants.map(a=>a.id===current.id?{...a,bandPairSelections:{...a.bandPairSelections,[id]:pair},bandTargetSelections:{...a.bandTargetSelections,[id]:[]}}:a)}));setPreviewTargetId(null);}}><option value="Front+Mid">Front + Mid</option><option value="Mid+Back">Mid + Back</option></select></label>}
              {menu==='Fight'&&['cinder-mine','cinder-inspect'].includes(selectedAction?.effect)&&<label>{selectedAction.effect==='cinder-mine'?'Enemy mine band':'Allied inspection band'} <select disabled={animation.busy||!!current.casting} value={cinderBand(current)} onChange={e=>{const value=e.target.value;setBattle(s=>({...s,combatants:s.combatants.map(a=>a.id===current.id?{...a,cinderBandChoice:value}:a)}));}}>{['Front','Mid','Back'].map(b=><option key={b}>{b}</option>)}</select></label>}
              {menu==='Fight'&&selectedAction?.effect==='cinder-disarm'&&<label>Detected mine <select disabled={animation.busy||!!current.casting} value={selectedCinderMine(battle,current)?.id||''} onChange={e=>{const value=e.target.value;setBattle(s=>({...s,combatants:s.combatants.map(a=>a.id===current.id?{...a,cinderMineChoice:value}:a)}));}}><option value="">Choose detected mine</option>{visibleCinderMines(battle,current).filter(m=>m.ownerSide!==current.side&&m.band===(current.formationBand||'Front')).map(m=><option key={m.id} value={m.id}>{m.band} · Cinder Mine</option>)}</select></label>}
              {current?.side==='ally'&&visibleCinderMines(battle,current).length>0&&<p className="muted">Known mines: {visibleCinderMines(battle,current).map(m=>`${m.ownerId===current.id?'Owned':'Detected'} · ${m.side} ${m.band} · one charge`).join(' / ')}</p>}
              {menu==='Fight'&&!charted&&<FirestormQueue battle={battle} current={current} timeline={timelineEntries} disabled={animation.busy||!!current.casting||!!battle.winner} onChange={choice=>setBattle(s=>({...s,combatants:s.combatants.map(a=>a.id===current.id?{...a,firestormChoice:choice}:a)}))} onAct={executeAction}/>}
              {menu==='Fight'&&!charted&&<TerrainFollowupQueue battle={battle} current={current} disabled={animation.busy||!!battle.winner}
                getProjection={componentId=>getCastProjection(battle,current.id,componentId)} onCast={castTerrainFollowup} onCancel={cancelTerrainFollowup}/>}
              {menu==='Fight'&&!charted&&<QueuedFusion battle={battle} current={current} timeline={timelineEntries} disabled={animation.busy||!!current.casting||!!battle.winner} onAct={actQueuedFusion}/>}
              {menu==='Fight'&&['slick-ground','ground-shift'].includes(selectedAction?.effect)&&<fieldset disabled={animation.busy||!!current.casting}><legend>Terrain placement</legend><label>Band <select value={current.terrainBandChoice||'Mid'} onChange={e=>{const value=e.target.value;setBattle(s=>({...s,combatants:s.combatants.map(a=>a.id===current.id?{...a,terrainBandChoice:value}:a)}));}}>{['Front','Mid','Back'].map(b=><option key={b}>{b}</option>)}</select></label>{selectedAction.effect==='ground-shift'&&<><label>Side <select value={current.terrainSideChoice||'enemy'} onChange={e=>{const value=e.target.value;setBattle(s=>({...s,combatants:s.combatants.map(a=>a.id===current.id?{...a,terrainSideChoice:value}:a)}));}}><option value="enemy">Enemy</option><option value="ally">Allied</option></select></label><label>Direction <select value={current.terrainDirectionChoice||'Back'} onChange={e=>{const value=e.target.value;setBattle(s=>({...s,combatants:s.combatants.map(a=>a.id===current.id?{...a,terrainDirectionChoice:value}:a)}));}}><option>Front</option><option>Back</option></select></label></>}<p>Slick Ground affects both sides. Ground Shift respects anchors and movement hazards; allied shifts deal no impact damage.</p></fieldset>}
              {menu==='Fight'&&selectedAction?.id==='water-whip'&&<label>Water Whip mode <select disabled={animation.busy||!!current.casting} value={current.waterWhipMode||'strike'} onChange={event=>{const mode=event.target.value;setBattle(s=>({...s,combatants:s.combatants.map(a=>a.id===current.id?{...a,waterWhipMode:mode}:a)}));}}><option value="strike">Strike · damage + Wet</option><option value="tether">Tether · Pull or Delay</option></select></label>}
              {menu==='Fight'&&selectedAction?.effect==='fire-wall'&&<label>Enemy boundary <select disabled={animation.busy||!!current.casting} value={fireBoundaryChoice(current)} onChange={e=>{const value=e.target.value;setBattle(s=>({...s,combatants:s.combatants.map(a=>a.id===current.id?{...a,fireBoundaryChoice:value}:a)}));}}><option value="Front-Mid">Front ↔ Mid</option><option value="Mid-Back">Mid ↔ Back</option></select></label>}
              {activeFireWalls(battle).length>0&&<p className="muted">Fire Walls: {activeFireWalls(battle).map(f=>`${f.side} ${f.boundary} · exposure ${Math.round(f.power)} · ${Math.max(0,f.until-Number(battle.combatants.find(a=>a.id===f.ownerId)?.conditionTurn||0)-1)} subsequent owner turns`).join(' / ')} · crossing hazards; Firestorm queue available for learned pairs</p>}
              {visibleFields.length>0&&<p className="muted">Fields: {visibleFields.map(f=>f.kind==='wire-snare'?`Wire Snare · ${f.side} ${f.boundary.replace('-', ' ↔ ')}`:`${f.kind} · ${f.side} ${f.band}`).join(' / ')}</p>}
              {menu==='Fight'&&selectedAction?.effect==='wire-snare-field'&&<label>Enemy boundary <select disabled={animation.busy||!!current.casting} value={wireTripLineBoundary(battle,current,selectedAction)||''} onChange={e=>{const boundary=e.target.value;setBattle(s=>({...s,combatants:s.combatants.map(a=>a.id===current.id?{...a,wireTripLineChoice:boundary}:a)}));}}>{wireTripLineBoundaries(battle,current).map(boundary=><option key={boundary} value={boundary}>{boundary.replace('-', ' ↔ ')}</option>)}</select></label>}
              {menu==='Fight'&&selectedAction?.effect==='tag-volley'&&<label>Enemy band <select disabled={animation.busy||!!current.casting} value={preview?.tagVolleyPlan?.band||''} onChange={e=>setPreviewTargetId(volleyBands.find(entry=>entry.band===e.target.value)?.target.id||null)}><option value="">Choose a band</option>{volleyBands.map(entry=><option key={entry.band}>{entry.band}</option>)}</select></label>}
              {menu==='Fight'&&selectedAction?.effect==='static-field'&&<fieldset disabled={animation.busy||!!current.casting||selectedAction.disabled}>
                <legend>Static Field band</legend>
                <label>Formation band <select value={staticFieldBand(current)} onChange={event=>{
                  const staticFieldBandChoice=event.target.value;
                  setBattle(state=>({...state,combatants:state.combatants.map(actor=>actor.id===current.id?{...actor,staticFieldBandChoice}:actor)}));
                }}>{['Front','Mid','Back'].map(band=><option key={band}>{band}</option>)}</select></label>
                <small>Grounded fighters on both sides are exposed. Wet and conductive terrain intensify the pulse.</small>
              </fieldset>}
              {menu==='Fight'&&selectedAction?.effect==='tool-trapline'&&<label>Enemy Front↔Mid and Mid↔Back · optional tag <select disabled={animation.busy||!!current.casting} value={current.trapTagChoice||'none'} onChange={e=>{const value=e.target.value;setBattle(s=>({...s,combatants:s.combatants.map(a=>a.id===current.id?{...a,trapTagChoice:value}:a)}));}}><option value="none">No tag</option><option value="Front-Mid">Front↔Mid (+1 tag)</option><option value="Mid-Back">Mid↔Back (+1 tag)</option></select></label>}
              {menu==='Fight'&&['tool-smoke','tool-caltrops','tool-kill-zone','oil-slick'].includes(selectedAction?.effect)&&<><label>Field band <select disabled={animation.busy||!!current.casting} value={toolFieldChoice(current,selectedAction).band} onChange={e=>{const value=e.target.value;setBattle(s=>({...s,combatants:s.combatants.map(a=>a.id===current.id?{...a,toolBandChoice:value}:a)}));}}>{['Front','Mid','Back'].map(b=><option key={b}>{b}</option>)}</select></label>{['tool-smoke','oil-slick'].includes(selectedAction.effect)&&<label>Field side <select disabled={animation.busy||!!current.casting} value={toolFieldChoice(current,selectedAction).side} onChange={e=>{const value=e.target.value;setBattle(s=>({...s,combatants:s.combatants.map(a=>a.id===current.id?{...a,toolSideChoice:value}:a)}));}}><option value="ally">Allied</option><option value="enemy">Enemy</option></select></label>}</>}
              {menu==='Fight'&&selectedAction?.effect==='storage-draw'&&<label>Stored weapon <select disabled={animation.busy||!!current.casting} value={storageDrawSelection(current)||''} onChange={e=>{const value=e.target.value;setBattle(s=>({...s,combatants:s.combatants.map(a=>a.id===current.id?{...a,storageDrawChoice:value}:a)}));}}><option value="">Choose a stored weapon</option>{storedWeaponChoices(current).map(w=><option key={w.id} value={w.id}>{w.label}</option>)}</select><small>Uses the main action · empty scroll retained · no ammunition refill</small></label>}
              {menu==='Fight'&&selectedAction?.effect==='quick-swap'&&<label>Ready weapon <select disabled={animation.busy||!!current.casting} value={quickSwapSelection(current)||''} onChange={e=>{const value=e.target.value;setBattle(s=>({...s,combatants:s.combatants.map(a=>a.id===current.id?{...a,quickSwapChoice:value}:a)}));}}><option value="">Choose another weapon</option>{readyWeaponChoices(current).map(w=><option key={w.id} value={w.id}>{w.label}</option>)}</select><small>Active: {activeWeaponLabel(current)} · main action retained</small></label>}
              {menu==='Fight'&&selectedAction?.effect==='sealing-lockdown'&&<label>Enemy band <select disabled={animation.busy||!!current.casting} value={lockdownBand(current)} onChange={e=>{const value=e.target.value;setBattle(s=>({...s,combatants:s.combatants.map(a=>a.id===current.id?{...a,lockdownBandChoice:value}:a)}));}}>{['Front','Mid','Back'].map(b=><option key={b}>{b}</option>)}</select></label>}
              {menu==='Fight'&&selectedAction?.effect==='sealing-dampening'&&<><label>Protect allied band <select disabled={animation.busy||!!current.casting} value={dampeningChoice(current).band} onChange={e=>{const value=e.target.value;setBattle(s=>({...s,combatants:s.combatants.map(a=>a.id===current.id?{...a,dampeningBandChoice:value}:a)}));}}>{['Front','Mid','Back'].map(b=><option key={b}>{b}</option>)}</select></label><label>Matching element <select disabled={animation.busy||!!current.casting} value={dampeningChoice(current).element} onChange={e=>{const value=e.target.value;setBattle(s=>({...s,combatants:s.combatants.map(a=>a.id===current.id?{...a,dampeningElementChoice:value}:a)}));}}>{SEAL_ELEMENTS.map(e=><option key={e}>{e}</option>)}</select></label></>}
              {menu==='Fight'&&selectedAction?.effect==='seal-break'&&previewTargetId&&<label>Effect to break <select disabled={animation.busy||!!current.casting} value={selectedSealBreak(battle,current,targetById(previewTargetId))?.key||''} onChange={e=>{const key=e.target.value,target=previewTargetId;setBattle(s=>({...s,combatants:s.combatants.map(a=>a.id===current.id?{...a,sealBreakSelections:{...a.sealBreakSelections,[target]:key}}:a)}));}}><option value="" disabled>Choose eligible effect</option>{sealBreakChoices(battle,current,targetById(previewTargetId)).map(c=><option key={c.key} value={c.key}>{c.label}</option>)}</select></label>}
              {menu==='Fight'&&['band-wall','sanctuary-ward'].includes(selectedAction?.effect) &&<label>Protect friendly band <select disabled={animation.busy||!!current.casting} value={wallBand(current,selectedAction)} onChange={e=>{const band=e.target.value;setBattle(s=>({...s,combatants:s.combatants.map(a=>a.id===current.id?{...a,wallBandChoice:band}:a)}));}}>{['Front','Mid','Back'].map(b=><option key={b} disabled={selectedAction.wallProfile==='stone-rampart'&&!!wallReason(battle,current,{...selectedAction,committedWallBand:b})}>{b}</option>)}</select></label>}
              {menu==='Fight'&&selectedAction?.effect==='anchored-ground'&&<label>Anchor grounded allies <select
                disabled={animation.busy||!!current.casting} value={anchorGroundBand(current,selectedAction)}
                onChange={e=>{const earthAnchorBandChoice=e.target.value;setBattle(s=>({...s,combatants:s.combatants.map(a=>a.id===current.id?{...a,earthAnchorBandChoice}:a)}));}}>
                {['Front','Mid','Back'].map(b=><option key={b} disabled={!anchoredGroundRecipients(battle,current,b).length}>{b}</option>)}
              </select></label>}
              {current.conditions?.['stone-armor']?.remaining>0&&<button type="button" disabled={animation.busy||!!current.casting}
                onClick={()=>setBattle(s=>endStoneArmor(s,current.id))}>Dismiss Stone Armor</button>}
              {menu==='Fight'&&selectedAction?.effect==='toxin-coat'&&<label>Coating carrier <select disabled={animation.busy||!!current.casting} value={chosenToxinCarrier(focusedTarget||current)||''} onChange={e=>{const carrier=e.target.value;setBattle(s=>({...s,combatants:s.combatants.map(a=>a.id===(focusedTarget||current).id?{...a,toxinCarrier:carrier}:a)}));}}>{toxinCarriers(focusedTarget||current).map(x=><option key={x} value={x}>{x}</option>)}</select></label>}
              {menu==='Fight'&&selectedAction?.chakraShockwave&&<fieldset className="dv50-substitution">
                <legend>Nearby enemies · automatic hits</legend>
                {bandChoices(battle,current,selectedAction).map(id=>{
                  const p=getActionPreview(battle,current.id,selectedAction.id,id);
                  if(!p)return null;
                  return <p key={id}>{p.target.name} · {p.minDamage}–{p.maxDamage} damage · {!p.shockwaveChance?'Immune to push and stagger':p.shockwaveDestination
                    ? `${p.shockwaveChance}% push: ${p.target.formationBand||'Front'} → ${p.shockwaveDestination}`
                    :`Displacement blocked · ${p.shockwaveChance}% Delay 10`}</p>;
                })}
                <p>Displaced fighters can trigger boundary hazards.</p>
              </fieldset>}
              {menu==='Fight'&&isBandAttack(selectedAction)&&!selectedAction.chakraShockwave&&<fieldset className="dv50-substitution dv53-fan" disabled={animation.busy||!!current.casting}>
                <legend>{selectedAction.effect==='pack-guard'?`Choose 1–2 other conscious allies in Gento’s current band`:(selectedAction.colonySupport||selectedAction.commandSupport)?`Choose 1–${selectedAction.maxTargets} eligible allies across allied bands`:selectedAction.effect==='puppet-fortress'?'Choose 1–3 conscious allies in the puppet band':selectedAction.maxTargetBands?`Choose 1–${selectedAction.maxTargets} enemies across up to ${selectedAction.maxTargetBands} bands`:selectedAction.effect==='mark-prey'?`Choose 1–${selectedAction.maxTargets} currently targetable enemies across bands`:selectedAction.anyEnemyBand?`Choose 1–${selectedAction.maxTargets} visible enemies across bands`:selectedAction.frontmostBandOnly?`Choose 1–${selectedAction.maxTargets} enemies in the frontmost occupied enemy band`:selectedAction.adjacentBands?`Choose 1–${selectedAction.maxTargets} enemies in ${bandPairChoice(current,selectedAction).join(' + ')}`:selectedAction.chainTargets?'Choose 1–3 enemies in jump order · each jump same/adjacent band':['chakra-barrier','wind-screen'].includes(selectedAction.effect)?'Choose 1–3 allies in one friendly band':selectedAction.friendlyBand?'Choose 1–3 allies in your band · one Antidote each':`Choose 1–${selectedAction.maxTargets||3} enemies in one band`}</legend>
                <p>{selectedAction.phoenixVolley?'Focus all three embers on one enemy, or divide them among selected enemies.':'Click a fighter to start a new selection. Add or remove targets below, then confirm once.'}</p>
                {selectedAction.canonicalGenjutsu&&bandChoices(battle,current,selectedAction).length>0&&
                  <p>{selectedAction.id==='distant-voice'?'False voice origin':'Affected path'} · {targetById(bandChoices(battle,current,selectedAction)[0])?.formationBand||'Front'} band</p>}
                {(selectedAction.friendlyBand?allies:enemies).filter(a=>bandTargetEligible(current,selectedAction,a)).map(a=>{const ids=bandChoices(battle,current,selectedAction),checked=ids.includes(a.id),candidate=checked?ids.filter(id=>id!==a.id):[...ids,a.id];return <label key={a.id}><input type="checkbox" checked={checked} disabled={!checked&&!validBandTargets(battle,current,selectedAction,candidate)} onChange={()=>{setBattle(s=>chooseBandTargets(s,current.id,selectedAction,candidate));setPreviewTargetId(candidate[0]||null);}}/>{selectedAction.chainTargets&&checked?`${ids.indexOf(a.id)+1}. `:''}{a.name} · {a.formationBand||'Front'}</label>;})}
                {bandChoices(battle,current,selectedAction).map(id=>{const p=getActionPreview(battle,current.id,selectedAction.id,id);return <p key={id}>{p?selectedAction.phoenixVolley?`${p.target.name}: ${p.supportLabel} at ${p.hitChance}% · ${p.minDamage}–${p.maxDamage} damage if all land`:selectedAction.effect==='mark-prey'?`${p.target.name}: Mark Prey for2 target turns;no damage`:(selectedAction.colonySupport||selectedAction.commandSupport)?`${p.target.name}: ${p.supportLabel}`:selectedAction.effect==='puppet-fortress'?`${p.target.name}: 28 Barrier for 2 turns; ends on puppet control loss`:selectedAction.effect==='wind-screen'?`${p.target.name}: incoming weapon-projectile aim −15 for 2 turns`:selectedAction.effect==='chakra-barrier'?`${p.target.name}: ${selectedAction.barrierValue} Barrier for 2 turns`:selectedAction.friendlyBand?`${p.target.name}: cure ordinary Poison and protect for 2 turns`:selectedAction.canonicalGenjutsu?`${p.target.name}: ${p.hitChance}% illusion contest`:`${p.target.name}: ${p.minDamage}–${p.maxDamage} damage · ${p.hitChance}% hit chance${(selectedAction.pullChance||selectedAction.id==='surging-current')?' · '+p.interactionLabel:p.debuffLabel?' · '+p.debuffLabel:''}`:'Selected target is no longer eligible.'}</p>;})}
                <p>{selectedAction.effect==='pack-guard'?'One shared charge, not one per ally. Recipients must still be in Gento’s band; no replacements.':(selectedAction.colonySupport||selectedAction.commandSupport)?'One Chakra payment and cooldown. Selected conscious allies may move between allied bands; no replacement targets.':selectedAction.maxTargetBands?'One ammunition payment and cooldown. Only selected enemies still in the committed bands are affected; no replacements.':selectedAction.effect==='mark-prey'?'One Chakra payment and cooldown. Only selected targetable enemies are marked;no replacement targets.':selectedAction.anyEnemyBand?'One ammunition payment and cooldown. Selected visible enemies may occupy different bands; no replacement targets.':selectedAction.adjacentBands?'One payment and cooldown. Selected targets must remain in the committed band pair; no replacements.':selectedAction.chainTargets?'One chakra payment and cooldown. Selection order is jump order. Invalid links, misses, Clone diversion and Substitution end the chain; no replacement targets.':'One chakra payment and cooldown. Only selected targets still eligible in this band when casting finishes are affected. Supplies are spent at commitment.'}</p>
              </fieldset>}
              {menu==='Fight'&&isShurikenFan(selectedAction)&&<fieldset className="dv50-substitution dv53-fan" disabled={animation.busy||!!current.casting}>
                <legend>Controlled spread: up to two enemies</legend>
                {[0,1].map(slot=><label key={slot}>{slot===0?'First target':'Second target'}<select aria-label={slot===0?'Fan first target':'Fan second target'} value={fanChoices(battle,current)[slot]||''} onChange={e=>{const ids=[...fanChoices(battle,current)];ids[slot]=e.target.value;const chosen=ids.filter(id=>enemies.some(a=>a.id===id&&a.hp>0));setBattle(s=>chooseFanTargets(s,current.id,chosen));setPreviewTargetId(chosen[0]);}}>{slot===1&&<option value="">None</option>}{enemies.filter(a=>a.hp>0).map(a=><option key={a.id} value={a.id} disabled={fanChoices(battle,current).some((id,i)=>i!==slot&&id===a.id)}>{a.name}</option>)}</select></label>)}
                {fanChoices(battle,current).map(id=>{const p=getActionPreview(battle,current.id,selectedAction.id,id);return <p key={id}>{p?`${p.target.name}: ${p.minDamage}–${p.maxDamage} damage · ${p.hitChance}% hit chance. ${p.defenseLabel||''}`:'Select a living enemy.'}</p>;})}
                <p>Three shuriken total · zero chakra · one action. Bypasses Clone/disguise. Guard/Substitution checked per target. Only selected enemies are hit.</p>
              </fieldset>}
              {menu==='Fight'&&selectedAction?.id==='clone-technique'&&<fieldset className="dv50-substitution" disabled={animation.busy||!!current.casting}>
                <legend>Clone decoy priority</legend>
                <label>Protect<select aria-label="Clone priority" value={clonePriority(current.clonePriority).mode} onChange={e=>{
                  const mode=e.target.value;
                  const eligible=clonePriorityTargets(battle,current);
                  const previous=current.clonePriority?.targetId;
                  const targetId=eligible.some(ally=>ally.id===previous)?previous:eligible[0]?.id;
                  setBattle(s=>chooseClonePriority(s,current.id,{mode,targetId}));
                }}>
                  <option value="self">Self</option>
                  <option value="ally" disabled={!clonePriorityTargets(battle,current).length}>One ally</option>
                  <option value="spread" disabled={!clonePriorityTargets(battle,current).length}>Self and one ally</option>
                </select></label>
                {clonePriority(current.clonePriority).mode!=='self'&&<label>Ally<select aria-label="Clone ally" value={clonePriority(current.clonePriority).targetId||''} onChange={e=>setBattle(s=>chooseClonePriority(s,current.id,{...current.clonePriority,targetId:e.target.value}))}>
                  {!clonePriorityTargets(battle,current).some(ally=>ally.id===current.clonePriority?.targetId)&&<option value={current.clonePriority?.targetId||''} disabled>Choose a conscious ally</option>}
                  {clonePriorityTargets(battle,current).map(ally=><option key={ally.id} value={ally.id}>{ally.name}</option>)}
                </select></label>}
                <p>{clonePlanLabel(clonePlan(battle,current))}. Area attacks disperse decoys.</p>
              </fieldset>}
              {menu==='Fight'&&selectedAction?.id==='transformation'&&<fieldset className="dv50-substitution" disabled={animation.busy||!!current.casting}>
                <legend>Transformation disguise</legend>
                <label>Appearance<select aria-label="Disguise appearance" value={disguiseChoice(battle,current).modelId||''} onChange={e=>setBattle(s=>chooseTransformation(s,current.id,{modelId:e.target.value}))}>{disguiseOptions(battle,current).models.filter(canSee).map(a=><option key={a.id} value={a.id}>{a.name} ({a.side===current.side?'ally diversion':'enemy disguise'})</option>)}</select></label>
                <label>Observer<select aria-label="Disguise observer" value={disguiseChoice(battle,current).observerId||''} onChange={e=>setBattle(s=>chooseTransformation(s,current.id,{observerId:e.target.value}))}>{disguiseOptions(battle,current).observers.filter(canSee).map(a=><option key={a.id} value={a.id}>{a.name}</option>)}</select></label>
                <p>{disguiseSummary(battle,current)}</p>
              </fieldset>}
              {menu==='Fight'&&selectedAction?.id==='substitution'&&<fieldset className="dv50-substitution" disabled={animation.busy||!!current.casting}>
                <legend>Substitution trigger</legend>
                <label>Activate on<select aria-label="Substitution activation" value={substitutionChoice(current.substitutionChoice).mode} onChange={e=>setBattle(s=>chooseSubstitution(s,current.id,{...current.substitutionChoice,mode:e.target.value}))}>
                  <option value="next">Next damaging hit</option><option value="fatal">Fatal hit</option><option value="heavy">Damage threshold</option><option value="critical-heavy">Critical or Heavy hit</option>
                </select></label>
                {substitutionChoice(current.substitutionChoice).mode==='heavy'&&<label>Minimum damage<select aria-label="Substitution damage threshold" value={substitutionChoice(current.substitutionChoice).percent} onChange={e=>setBattle(s=>chooseSubstitution(s,current.id,{...current.substitutionChoice,percent:Number(e.target.value)}))}>{[20,30,50].map(n=><option value={n} key={n}>{n}% max HP ({Math.ceil(current.maxHp*n/100)} HP)</option>)}</select></label>}
                <p>{substitutionLabel(current)}. Costs {selectedAction.cost} chakra when cast; expires at the start of your next turn. Existing Burn and Poison still tick.</p>
              </fieldset>}
              {menu==='Fight'&&selectedAction&&<p className="dv10-cast-sequence"><b>{selectedCastProjection?.handSigns ?? selectedAction.handSigns ?? 0} hand signs · </b>{selectedCastProjection?.delaySteps>0?<><b>Cast: </b>{current.name} prepares → {selectedCastProjection.entries.filter(e=>e.type==='actor').slice(1,selectedCastProjection.delaySteps+1).map(e=>e.actor.name).join(' → ')} → {selectedAction.label}</>:'Resolves during the current action.'}</p>}
              {menu==='Fight'&&selectedCastProjection?.interruptionRisk&&<p className="dv10-command-warning">Interruption risk: {selectedCastProjection.enemiesBefore.length ? selectedCastProjection.enemiesBefore.map(e=>e.name).join(', ') + ' can act before release.' : 'Enemies may act before release.'}</p>}
              {menu==='Items'&&itemPreview?.effectLabel&&<p className="dv10-command-description">{itemPreview.effectLabel}</p>}
              {menu==='Tactics'&&selectedTactic&&<p className="dv10-command-description">{tacticPreview?.effectLabel||selectedTactic.description}</p>}
              {menu==='Fight'&&selectedAction&&focusedTarget&&summonTargetReason(battle,current,selectedAction.id,focusedTarget)&&<p className="dv10-command-warning">{summonTargetReason(battle,current,selectedAction.id,focusedTarget)}</p>}
              {!preview?.cover&&preview?.resolvedTargetId&&preview.resolvedTargetId!==previewTargetId&&<p className="dv10-target-conditions">Actual recipient: <b>{preview.target.name}</b> (Protect / redirection)</p>}
              {preview?.defenseLabel&&<p className="dv10-target-conditions">{preview.defenseLabel}</p>}
              {preview?.interactionLabel&&<p className="dv10-target-conditions">{preview.interactionLabel}</p>}
              {focusedTarget&&castReadReport(battle,'ally',focusedTarget)&&<p>{castReadText(castReadReport(battle,'ally',focusedTarget))}</p>}
              {focusedSensoryRead && <p>Squad sensory read: {focusedSensoryRead}{!charted && ' band'}</p>}
              {examinedPatients.length>1&&<label>Examined patient <select value={chosenPatient.id} onChange={e=>setMedicalPatientId(e.target.value)}>
                {examinedPatients.map(patient=><option key={patient.id} value={patient.id}>{patient.name}</option>)}
              </select></label>}
              {gridAction && <p className="dv10-command-description">{areaPlan?.legal
                ? `Effect center ${chartedTileLabel(chartedAreaCenter)} · ${areaPlan.tiles.length} tiles`
                : 'Select a tile on the battlefield to preview the effect.'}</p>}
              <ChakraPulseFindings report={latestCanonicalPulseReport(battle,'ally')}/>
              <MedicalFindings patient={chosenPatient}/>
              {focusedTarget&&conditionRows(focusedTarget).length>0&&<p className="dv10-target-conditions">{conditionRows(focusedTarget).map(s=>`${s.label}: ${s.durationText}`).join(' · ')}</p>}
              {current.kind!=='summon'&&activeCommand&&<button type="button" className="dv12-open" onClick={()=>setDetailsOpen(true)}>View Details</button>}
              {detailsOpen&&activeCommand&&<CombatDetailsModal command={activeCommand} menu={menu} preview={menu==='Items'?itemPreview:menu==='Tactics'?tacticPreview:preview} cast={menu==='Fight'?selectedCastProjection:null} target={activeCommand.targetType==='self'?current:focusedTarget} targetValid={targetIsValid(activeCommand.targetType==='self'?current.id:previewTargetId,activeCommand.targetType,activeCommand.id)} onClose={()=>setDetailsOpen(false)}>
               {menu==='Items'?<ItemPreview preview={itemPreview} item={selectedItem}/>:menu==='Tactics'?<TacticPreview preview={tacticPreview} action={selectedTactic}/>:<ActionPreview preview={preview} action={selectedAction} equipped={currentEquipment} castProjection={selectedCastProjection}/>}
              </CombatDetailsModal>}
            </section></div>
            <div className="dv10-command-confirm">
              {endedFusion && <CombinationEndNotice outcome={endedFusion} onDismiss={() => setBattle(state => ({
                ...state, dismissedQueuedFusionOutcomeId: endedFusion.id,
              }))}/>}
              {endedTerrain && <CombinationEndNotice outcome={endedTerrain} label="Terrain combo outcome" dismissLabel="Dismiss terrain outcome" onDismiss={() => setBattle(state => ({
                ...state, dismissedTerrainFollowupOutcomeId: endedTerrain.id,
              }))}/>}
              {endedFirestorm && <CombinationEndNotice outcome={endedFirestorm} label="Firestorm Vortex outcome" dismissLabel="Dismiss Firestorm outcome" onDismiss={() => setBattle(state => ({
                ...state, dismissedFirestormOutcomeId: endedFirestorm.id,
              }))}/>}
              {((!endedFusion && !endedTerrain && !endedFirestorm) || activeCommand) && <>
                <span className="m193-dock-target">{selfCommand ? <>
                  <span className="m193-desktop-target-label">Target: </span><span className="m193-mobile-target-label">Self: </span>{current.name}
                </> : dockTarget}
                {activeCommand && <small className="m193-dock-action">{activeCommand.label}</small>}</span>
                <button type="button" disabled={!confirmReady} onClick={()=>commitActiveCommand(commandTargetId)}>{charted && <MapGlyph kind="confirm"/>}<span>Confirm Action</span></button>
              </>}
            </div>
          </div>
        </section>}

        {!animation.busy && battle.winner && <section aria-label="Combat result" data-outcome-reason={battle.outcomeReason} className={`m3-outcome ${battle.winner === 'ally' ? 'victory' : 'defeat'}`}><p className="m3-eyebrow">{battle.missionEncounter && !practice ? 'Mission Combat Complete' : 'Combat Test Complete'}</p><h2>{courierExtracted ? 'Courier Extracted' : lanternRun ? 'Escort Failed' : battle.winner === 'ally' ? 'Squad Victory' : 'Squad Defeated'}</h2>{courierExtracted && <p>The courier reached the lantern line. The squad can leave without defeating the remaining enemies.</p>}<p>{practice
          ? 'This practice encounter does not change campaign saves or progression.'
          : battle.missionEncounter ? 'Ending resources return to the mission. Documented wounds and diagnoses carry into the mission report.'
          : 'Combat growth from this practice encounter is saved.'}</p>{!practice && <CombatGrowthSummary summary={growthSummary}/>}<div>{practice && <button className="secondary big" onClick={practice.onReset}>Reset Practice</button>}{!battle.missionEncounter && <button className="secondary big" onClick={replay}>Replay Encounter</button>}<button className="primary big" onClick={onClose}>{practice ? 'Exit Practice' : battle.missionEncounter ? 'Return to Mission' : 'Return to Game'}</button></div></section>}
      </main>

      <CastWarning
        warning={castWarning}
        onCancel={() => setCastWarning(null)}
        onContinue={() => {
          if (!castWarning) return;
          if (castWarning.terrainRequest) executeTerrainFollowup(castWarning.terrainRequest, castWarning.command);
          else act(castWarning.actionId, castWarning.targetId, true);
        }}
      />
    </div>
  );
}

import FirestormQueue, { FirestormZoneChips } from './FirestormQueue.jsx';
