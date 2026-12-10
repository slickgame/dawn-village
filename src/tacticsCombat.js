import {trainedAnalyze,markOpening} from './criticalCombat.js';
import {getActionPreview} from './combatBaseCore.js';
import {cooldownRemaining,startCooldown} from './combatConditions.js';
import {revealedFor,sensoryVisibleTo} from './sensory.js';
import {hidden} from './stealth.js';
import {chartedPosition,chartedTile,chartedVisible,isChartedBattlefield} from './chartedBattlefield.js';
import {hasCondition,needsLockCheck,removeCondition} from './combatConditions.js';
import { advanceEnemies, completeManualTurn, getCurrentActor, playerAct } from './combat.js';
import { bingoEntryFor, createEnemyAnalysisSnapshot } from './bingoBook.js';
import { fieldAnalyzeValues } from './fieldAnalyzeRows.js';
import { relationshipEffectProfile } from './relationships.js';

export const TACTIC_ACTIONS = [
  {id:'wake-ally',label:'Wake Ally',category:'Tactics',targetType:'ally',description:'Spend an action waking a conscious ally from beginner Sleep. No chakra cost.'},
  {
    id: 'guard',
    label: 'Guard',
    category: 'Tactics',
    targetType: 'self',
    description: 'Brace for the next attack and recover up to 3 Chakra.',
    engineAction: true
  },
  {
    id: 'wait',
    label: 'Wait',
    category: 'Tactics',
    targetType: 'self',
    description: 'Hold position and recover up to 8 Chakra without defensive cover.',
    engineAction: true
  },
  {
    id: 'chakra-charge',
    label: 'Charge Chakra',
    category: 'Tactics',
    targetType: 'self',
    description: 'Spend the turn rebuilding up to 14 Chakra without defensive cover. Trained Chakra Focus restores up to 16.'
  },
  {
    id: 'protect',
    label: 'Protect',
    category: 'Tactics',
    targetType: 'ally',
    description: 'Cover a squadmate and reduce the next clean hit they take. Cannot target yourself; use Guard instead.'
  },
  {
    id: 'analyze',
    label: 'Analyze',
    category: 'Tactics',
    targetType: 'enemy',
    description: 'Study an enemy instead of attacking. Reveals a combat profile and records it in the Bingo Book for future encounters with that same enemy type.'
  }
];

function cloneCombatants(state) {
  return state.combatants.map(actor => ({
    ...actor,
    equipment: [...(actor.equipment || [])],
    supplies: { ...(actor.supplies || {}) },
    actions: actor.actions,
    relationshipEffects: [...(actor.relationshipEffects || [])],
    relationshipCover: actor.relationshipCover ? { ...actor.relationshipCover } : null
  }));
}

const enemyVisible = (state, actor, target) => isChartedBattlefield(state)
  ? chartedVisible(state, actor.side, target)
  : sensoryVisibleTo(actor,target);

const mistTactic = {
  id: 'mist-hide', label: 'Hide in rear mist', category: 'Tactics', targetType: 'self',
  description: 'Spend an action to become Hidden in this mist. Leaving the mist or attacking breaks concealment.'
};
const canUseMist = (state, actor) => isChartedBattlefield(state) && state.chartedBattlefield.rearMist
  && chartedTile(state, chartedPosition(state, actor.id)) === 'mist';
const mistBlocker = actor => hidden(actor) ? 'Already Hidden.'
  : revealedFor({ side: 'enemy' }, actor) ? 'Revealed units cannot hide.' : null;

function livingTarget(state, targetId) {
  return state?.combatants?.find(actor => actor.id === targetId && actor.hp > 0) || null;
}

function activeProtectiveEffect(actor, targetId) {
  return (actor?.relationshipEffects || []).find(effect => effect.type === 'protective-instinct' && effect.towardId === targetId) || null;
}

function protectRelationshipProfile(run, actor, target) {
  if (!actor || !target || actor.kind !== 'genin') {
    return { multiplier: 0.5, enhanced: false, label: 'Standard cover' };
  }
  const active = activeProtectiveEffect(actor, target.id);
  const relation = relationshipEffectProfile(run, actor.id, target.id);
  let multiplier = 0.5;
  let label = 'Standard cover';

  if (relation?.trust >= 80 && relation?.familiarity >= 60) {
    multiplier = 0.38;
    label = 'Instinctive trusted cover';
  } else if (relation?.trust >= 65 && relation?.familiarity >= 45) {
    multiplier = 0.42;
    label = 'Trusted cover';
  } else if (relation?.trust >= 50 && relation?.familiarity >= 60) {
    multiplier = 0.45;
    label = 'Familiar cover';
  }

  if (active) {
    multiplier = Math.min(multiplier, Number(active.protectMultiplier || 0.42));
    label = 'Protective Instinct';
  }

  return { multiplier, enhanced: multiplier < 0.5, label, active, relation };
}

export function getAvailableTacticActions(state, actor) {
  if (!state || !actor || actor.side !== 'ally') return [];
  const actions = canUseMist(state, actor) ? [...TACTIC_ACTIONS, mistTactic] : TACTIC_ACTIONS;
  return actions.map(action => {
    let disabledReason = action.id==='analyze'&&trainedAnalyze(actor)&&cooldownRemaining(actor,'analyze')>0?`Cooldown: ${cooldownRemaining(actor,'analyze')} own turns.`:null;
    if(action.id==='wake-ally'&&!state.combatants.some(a=>a.side===actor.side&&a.id!==actor.id&&a.hp>0&&hasCondition(a,'sleep')))disabledReason='No sleeping conscious ally.';
    if (action.id === mistTactic.id) disabledReason = mistBlocker(actor);
    if (action.id === 'protect') {
      const otherLivingAlly = state.combatants.some(candidate => candidate.side === actor.side && candidate.hp > 0 && candidate.id !== actor.id);
      if (!otherLivingAlly) disabledReason = 'No conscious squadmate is available to protect.';
    }
    return {
      ...action,
      ...(action.id==='analyze'&&trainedAnalyze(actor)?{cost:0,handSigns:0,cooldown:2,description:action.description+' Also reveals HP%, chakra band, visible effects and attack hit chances; next squad damaging attack +10pp Critical Chance for2 target turns.'}:{}),
      disabled: !!disabledReason,
      disabledReason
    };
  });
}

export function getTacticPreview(state, run, actorId, actionId, targetId) {
  const actor = state?.combatants?.find(candidate => candidate.id === actorId);
  const action = TACTIC_ACTIONS.find(candidate => candidate.id === actionId);
  const target = livingTarget(state, targetId);
  if (!actor || !action || action.targetType === 'self' || !target) return null;

  if (action.targetType === 'enemy' && (target.side === actor.side||!enemyVisible(state,actor,target))) return null;
  if (action.targetType === 'ally' && target.side !== actor.side) return null;
  if (action.id === 'protect' && target.id === actor.id) return null;

  if (action.id === 'protect') {
    const cover = protectRelationshipProfile(run, actor, target);
    const reduction = Math.round((1 - cover.multiplier) * 100);
    return {
      action,
      target,
      effectLabel: cover.enhanced
        ? `${cover.label}: ${target.name} gains coordinated cover; the next clean hit is reduced by about ${reduction}%.`
        : `${target.name} will gain cover against the next clean hit.`,
      relationshipCover: cover,
      knownEntry: null
    };
  }

  if (action.id === 'analyze') {
    if(trainedAnalyze(actor)&&cooldownRemaining(actor,'analyze')>0)return null;
    const knownEntry = bingoEntryFor(run, target);
    return {
      action,
      target,
      effectLabel: (hasCondition(actor,'sensory-noise')
        ? 'Sensory information is unreliable: Analyze will be inconclusive and will not record or reveal a profile. Use Release first.'
        : knownEntry
        ? 'Refresh this known Bingo Book profile and restore full field-read information for this enemy type.'
        : 'Reveal role, affinity, combat strengths, known techniques, and equipment; save the profile to the Bingo Book.')+(trainedAnalyze(actor)&&!hasCondition(actor,'sensory-noise')?' Reveal HP%, chakra band, visible effects and attack hit chances; next squad damaging attack +10pp Critical Chance. Cooldown2.':''),
      knownEntry,
      sourceDescription:trainedAnalyze(actor)?'Exact HP%, chakra band, visible conditions, attack hit chances; next squad damaging attack +10pp Critical Chance. CD2.':null
    };
  }

  return null;
}

export function resolveTacticAction(inputState, run, actionId, targetId = null, context = {}) {
  let state = inputState;
  let actor = getCurrentActor(state);
  const action = actionId === mistTactic.id ? mistTactic : TACTIC_ACTIONS.find(candidate => candidate.id === actionId);
  if (!state || !actor || actor.side !== 'ally' || !action) return { state, analysis: null };
  if(needsLockCheck(actor)){const turn=actor.conditionTurn||0;state=advanceEnemies(state);const next=getCurrentActor(state);if(!next||next.id!==actor.id||(next.conditionTurn||0)!==turn)return {state,analysis:null};actor=next;}

  if (action.engineAction) {
    return { state: playerAct(state, action.id, null), analysis: null };
  }

  if(action.id==='analyze'&&trainedAnalyze(actor)&&cooldownRemaining(actor,'analyze')>0)return {state,analysis:null};
  const nextCombatants = cloneCombatants(state);
  const nextActor = nextCombatants.find(candidate => candidate.id === actor.id);
  const logs = [];
  let analysis = null;

  if (action.id === mistTactic.id) {
    if (!canUseMist(state, actor) || mistBlocker(actor)) return { state, analysis: null };
    Object.assign(nextActor, { hidden: true, terrainMistHidden: true,
      concealmentRevision: Number(nextActor.concealmentRevision || 0) + 1 });
    logs.push(`${nextActor.name} hides in the rear mist.`);
  } else if (action.id === 'chakra-charge') {
    const restored = Math.min(14, Math.max(0, nextActor.maxChakra - nextActor.chakra));
    nextActor.chakra = Math.min(nextActor.maxChakra, nextActor.chakra + 14);
    logs.push(`${nextActor.name} charges Chakra and recovers ${restored} Chakra.`);
  } else {
    const target = nextCombatants.find(candidate => candidate.id === targetId && candidate.hp > 0);
    if (!target) return { state, analysis: null };

    if(action.id==='wake-ally'){if(target.side!==actor.side||target.id===actor.id||!hasCondition(target,'sleep'))return {state,analysis:null};Object.assign(target,removeCondition(target,'sleep',true));logs.push(`${actor.name} wakes ${target.name}.`);
    } else if (action.id === 'protect') {
      if (target.side !== actor.side || target.id === actor.id) return { state, analysis: null };
      const cover = protectRelationshipProfile(run, actor, target);
      target.guarding = true;
      target.guardSource = 'protect';
      target.relationshipCover = cover.enhanced ? {
        sourceId: nextActor.id,
        sourceName: nextActor.name,
        multiplier: cover.multiplier,
        label: cover.label
      } : null;
      logs.push(cover.enhanced
        ? `${nextActor.name} moves to protect ${target.name}. ${cover.label} strengthens their coordination beyond ordinary cover.`
        : `${nextActor.name} moves to protect ${target.name}; the next clean hit against ${target.name} will be partially absorbed.`);
    } else if (action.id === 'analyze') {
      if(!enemyVisible(state,actor,target))return {state,analysis:null};
      if (target.side === actor.side) return { state, analysis: null };
      if(trainedAnalyze(nextActor))Object.assign(nextActor,startCooldown(nextActor,{id:'analyze',cooldown:2}));
      if(hasCondition(nextActor,'sensory-noise')){
        logs.push(`${nextActor.name}'s sensory information is unreliable. Analysis is inconclusive; no hidden profile is revealed or recorded. Release the interference and try again.`);
      }else{
      // On the first successful scan after upgrading an old checkpoint, retain
      // its already acquired readings as the baseline for first-open highlights.
      if (isChartedBattlefield(state) && target.inspectionAnalyzeBaseline == null)
        target.inspectionAnalyzeBaseline = fieldAnalyzeValues(state, target);
      target.analyzedBy = [...new Set([...(target.analyzedBy||[]),nextActor.id])];
      target.affinityKnown = true;
      target.bingoKnown = true;
      analysis = createEnemyAnalysisSnapshot(target, {
        day: context.day ?? run?.day ?? null,
        source: nextActor.kind === 'jonin' ? 'Jonin Field Analysis' : 'Squad Field Analysis'
      });
      if(trainedAnalyze(nextActor)){
       const chakraRatio=target.maxChakra?target.chakra/target.maxChakra:0;
       const report={hpPercent:100*target.hp/target.maxHp,chakraBand:chakraRatio<=0?'Empty':chakraRatio<=.25?'Low':chakraRatio<=.75?'Moderate':'High',conditions:Object.entries(target.conditions||{}).filter(([,v])=>v.remaining>0&&!v.hidden).map(([id])=>id),hitChances:Object.fromEntries((nextActor.actions||[]).filter(a=>a.targetType==='enemy'&&a.basePower>0).map(a=>[a.label,getActionPreview(state,actor.id,a.id,target.id)?.hitChance]).filter(([,v])=>v!=null))};
       target.analysisIntel={...target.analysisIntel,[actor.side]:report};analysis={...analysis,tacticalReport:report};
       markOpening(nextActor,target,'analyze');
       logs.push(`${target.name}: HP ${report.hpPercent}%; Chakra ${report.chakraBand}; visible effects ${report.conditions.join(', ')||'none'}; hit chances ${Object.entries(report.hitChances).map(([name,chance])=>`${name} ${chance}%`).join(', ')||'no eligible attack'}. Squad weakness: +10pp Critical Chance.`);
      }
      target.bingoEntry = analysis;
      logs.push(`${nextActor.name} analyzes ${target.name}. Its combat profile is recorded in the Bingo Book.`);
      }
    }
  }

  const stepped = {
    ...state,
    combatants: nextCombatants,
    log: [...state.log, ...logs].slice(-18),
    turnIndex: state.turnIndex + 1
  };
  const advanced = completeManualTurn(state, stepped);

  return { state: advanced, analysis };
}
