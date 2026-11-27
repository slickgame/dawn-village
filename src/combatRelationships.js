import * as timeline from './combatTimeline.js';
import { ensureRelationshipState, relationshipEffectProfile } from './relationships.js';

const JONIN_ID = 'player-jonin';
const LOW_HP_THRESHOLD = 0.35;
const MAX_RELATIONSHIP_EVENTS = 40;

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, Number(value || 0)));
}

function livingGenin(state) {
  return (state?.combatants || []).filter(actor => actor.side === 'ally' && actor.kind === 'genin' && actor.hp > 0);
}

function actorById(state, id) {
  return state?.combatants?.find(actor => actor.id === id) || null;
}

function coreTrait(actor) {
  return actor?.coreTrait || actor?.sourceStudent?.hidden?.coreTrait || actor?.sourceStudent?.visible?.coreTrait || null;
}

function relationshipSnapshot(run, actor) {
  if (!actor || actor.side !== 'ally') return null;
  const allies = {};
  for (const target of [
    { id: JONIN_ID },
    ...(run?.squad || []).map(student => ({ id: student.id }))
  ]) {
    if (target.id === actor.id) continue;
    const profile = relationshipEffectProfile(run, actor.id, target.id);
    if (!profile) continue;
    allies[target.id] = {
      trust: profile.trust,
      respect: profile.respect,
      rivalry: profile.rivalry,
      friction: profile.friction,
      familiarity: profile.familiarity,
      read: profile.read
    };
  }

  const command = actor.kind === 'genin' ? allies[JONIN_ID] : null;
  const commandConfidenceChance = command
    ? clamp((command.trust - 40) * 0.018 + (command.respect - 40) * 0.008 - command.friction * 0.006, 0, 0.78)
    : 0;
  const extraImpulseChance = command
    ? clamp((command.friction - 35) * 0.002, 0, 0.1)
    : 0;

  return {
    commandConfidenceChance,
    extraImpulseChance,
    toward: allies
  };
}

export function decorateCombatWithRelationships(runInput, stateInput) {
  if (!stateInput) return stateInput;
  const run = ensureRelationshipState(runInput);
  return {
    ...stateInput,
    relationshipEvents: [...(stateInput.relationshipEvents || [])],
    combatants: (stateInput.combatants || []).map(actor => actor.side !== 'ally' ? actor : ({
      ...actor,
      relationshipCombat: relationshipSnapshot(run, actor),
      relationshipEffects: [...(actor.relationshipEffects || [])]
    }))
  };
}

function effectAccuracyBonus(actor) {
  return (actor?.relationshipEffects || []).reduce((sum, effect) => sum + Number(effect.accuracyBonus || 0), 0);
}

function effectResolveBonus(actor) {
  return (actor?.relationshipEffects || []).reduce((sum, effect) => sum + Number(effect.resolveBonus || 0), 0);
}

function prepareActorForRelationshipEffects(state, actorId) {
  const actor = actorById(state, actorId);
  if (!actor) return state;
  const accuracyBonus = effectAccuracyBonus(actor);
  const resolveBonus = effectResolveBonus(actor);
  if (!accuracyBonus && !resolveBonus) return state;

  return {
    ...state,
    combatants: state.combatants.map(candidate => {
      if (candidate.id !== actorId) return candidate;
      return {
        ...candidate,
        stats: {
          ...(candidate.stats || {}),
          Resolve: Number(candidate.stats?.Resolve || 50) + resolveBonus
        },
        actions: (candidate.actions || []).map(action => {
          if (!accuracyBonus || action.targetType !== 'enemy') return action;
          const baseAccuracy = Number(action.accuracyBase ?? 92);
          const originalAccuracy = Number(action.originalAccuracyBase ?? baseAccuracy);
          return {
            ...action,
            accuracyBase: baseAccuracy + accuracyBonus,
            originalAccuracyBase: originalAccuracy + accuracyBonus,
            relationshipAccuracyBonus: accuracyBonus
          };
        })
      };
    })
  };
}

function restoreActorTransientFields(state, referenceState, actorId) {
  const original = actorById(referenceState, actorId);
  if (!original) return state;
  return {
    ...state,
    combatants: state.combatants.map(actor => actor.id !== actorId ? actor : ({
      ...actor,
      stats: original.stats,
      actions: original.actions,
      coreTrait: original.coreTrait,
      relationshipCombat: original.relationshipCombat || actor.relationshipCombat
    }))
  };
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

function addRelationshipEvent(stateInput, event, logLine = null) {
  const state = stateInput || {};
  const existing = state.relationshipEvents || [];
  if (event?.id && existing.some(row => row.id === event.id)) return state;
  return {
    ...state,
    relationshipEvents: [...existing, event].filter(Boolean).slice(-MAX_RELATIONSHIP_EVENTS),
    log: logLine ? [...(state.log || []), logLine].slice(-18) : state.log
  };
}

function addOrReplaceEffect(stateInput, actorId, effect) {
  if (!effect || !actorId) return stateInput;
  return {
    ...stateInput,
    combatants: stateInput.combatants.map(actor => {
      if (actor.id !== actorId) return actor;
      const effects = (actor.relationshipEffects || []).filter(row => row.type !== effect.type);
      return { ...actor, relationshipEffects: [...effects, effect] };
    })
  };
}

function consumeActingEffects(stateInput, actorId) {
  if (!actorId) return stateInput;
  return {
    ...stateInput,
    combatants: stateInput.combatants.map(actor => actor.id !== actorId ? actor : ({
      ...actor,
      relationshipEffects: (actor.relationshipEffects || []).filter(effect => !effect.expiresAfterAction)
    }))
  };
}

function pruneExpiredEffects(stateInput) {
  if (!stateInput) return stateInput;
  const round = Number(stateInput.round || 1);
  return {
    ...stateInput,
    combatants: stateInput.combatants.map(actor => ({
      ...actor,
      relationshipEffects: (actor.relationshipEffects || []).filter(effect => effect.expiresRound == null || round <= Number(effect.expiresRound))
    }))
  };
}

function strongestEnemyAction(actor) {
  return timeline.getAvailableActions(actor)
    .filter(action => !action.disabled && action.targetType === 'enemy')
    .sort((a, b) => Number(b.basePower || 0) - Number(a.basePower || 0))[0] || null;
}

function activeRivalryEffect(actor) {
  return (actor?.relationshipEffects || []).find(effect => effect.type === 'rivalry-inspiration') || null;
}

function relationshipOverreach(actor, requestedActionId) {
  if (!actor || actor.kind !== 'genin') return null;
  const competitive = ['Competitive', 'Proud', 'Ambitious'].includes(coreTrait(actor));
  const rivalryEffect = activeRivalryEffect(actor);
  let chance = Number(actor.relationshipCombat?.extraImpulseChance || 0);
  if (competitive && rivalryEffect) chance += Number(rivalryEffect.overreachChance || 0.05);
  chance = clamp(chance, 0, 0.16);
  if (chance <= 0 || Math.random() >= chance) return null;
  const action = strongestEnemyAction(actor);
  if (!action || action.id === requestedActionId) return null;
  return action;
}

function suppressImpulseThroughCommandConfidence(referenceState, preparedState, actor, requestedActionId, targetId, firstResult) {
  if (!actor || actor.kind !== 'genin' || firstResult?.lastImpulse !== actor.name) return firstResult;
  const chance = Number(actor.relationshipCombat?.commandConfidenceChance || 0);
  if (chance <= 0 || Math.random() >= chance) return firstResult;

  const focused = {
    ...preparedState,
    combatants: preparedState.combatants.map(candidate => candidate.id === actor.id
      ? { ...candidate, coreTrait: 'Relationship Focused' }
      : candidate)
  };
  let result = timeline.playerAct(focused, requestedActionId, targetId);
  result = restoreActorTransientFields(result, referenceState, actor.id);
  result = addRelationshipEvent(result, {
    id: `command-confidence-${actor.id}-${referenceState.round}-${(referenceState.relationshipEvents || []).length}`,
    type: 'command-confidence',
    fromId: actor.id,
    fromName: actor.name,
    towardId: JONIN_ID,
    towardName: 'Player Jonin',
    trigger: 'Command confidence',
    note: `${actor.name} checks an impulsive reaction and follows the Jonin's original command.`,
    round: referenceState.round
  }, `COMMAND CONFIDENCE — ${actor.name} reins in an impulse and follows the Jonin's call.`);
  return result;
}

function offensivePerformanceSources(beforeState, afterState) {
  const added = appendedLogs(beforeState?.log || [], afterState?.log || []);
  const sources = [];
  for (const actor of livingGenin(beforeState)) {
    const prefix = `${actor.name} uses `;
    const damage = added
      .filter(line => line.startsWith(prefix))
      .map(line => Number(line.match(/ for (\d+) damage\./)?.[1] || 0))
      .reduce((sum, value) => sum + value, 0);
    if (damage <= 0) continue;
    const enemyKo = (beforeState.combatants || []).some(beforeEnemy => {
      if (beforeEnemy.side !== 'enemy' || beforeEnemy.hp <= 0) return false;
      const afterEnemy = actorById(afterState, beforeEnemy.id);
      return afterEnemy && afterEnemy.hp <= 0;
    });
    if (damage >= 20 || enemyKo) sources.push({ actor, damage, enemyKo });
  }
  return sources;
}

function triggerOffensiveRelationshipReactions(beforeState, afterState) {
  let state = afterState;
  for (const performance of offensivePerformanceSources(beforeState, state)) {
    const source = performance.actor;
    for (const observer of livingGenin(state)) {
      if (observer.id === source.id) continue;
      const relation = observer.relationshipCombat?.toward?.[source.id];
      if (!relation) continue;

      if (relation.rivalry >= 30 && relation.respect >= 35) {
        const effect = {
          id: `rivalry-${observer.id}-${source.id}-${state.round}`,
          type: 'rivalry-inspiration',
          label: 'Rivalry Inspiration',
          sourceId: source.id,
          sourceName: source.name,
          accuracyBonus: 5,
          resolveBonus: 6,
          overreachChance: 0.05,
          expiresAfterAction: true,
          startedRound: state.round
        };
        state = addOrReplaceEffect(state, observer.id, effect);
        state = addRelationshipEvent(state, {
          id: `reaction-rivalry-${observer.id}-${source.id}-${state.round}-${(state.relationshipEvents || []).length}`,
          type: 'rivalry-inspiration',
          fromId: observer.id,
          fromName: observer.name,
          towardId: source.id,
          towardName: source.name,
          trigger: performance.enemyKo ? 'Rival scores a knockout' : 'Rival lands a decisive hit',
          note: `${observer.name} is fired up by ${source.name}'s performance and wants to match it.`,
          round: state.round
        }, `RIVALRY INSPIRATION — ${observer.name} sees ${source.name} excel and refuses to be outdone. Their next attack is more confident, but competitive overreach is possible.`);
        continue;
      }

      if (relation.trust >= 60 && relation.familiarity >= 45) {
        const effect = {
          id: `follow-up-${observer.id}-${source.id}-${state.round}`,
          type: 'trusted-follow-up',
          label: 'Trusted Follow-Up',
          sourceId: source.id,
          sourceName: source.name,
          accuracyBonus: 3,
          resolveBonus: 3,
          expiresAfterAction: true,
          startedRound: state.round
        };
        state = addOrReplaceEffect(state, observer.id, effect);
        state = addRelationshipEvent(state, {
          id: `reaction-followup-${observer.id}-${source.id}-${state.round}-${(state.relationshipEvents || []).length}`,
          type: 'trusted-follow-up',
          fromId: observer.id,
          fromName: observer.name,
          towardId: source.id,
          towardName: source.name,
          trigger: 'Trusted teammate creates an opening',
          note: `${observer.name} reads ${source.name}'s attack cleanly and prepares to follow the opening.`,
          round: state.round
        }, `TRUSTED FOLLOW-UP — ${observer.name} reads the opening created by ${source.name}. Their next attack gains a small accuracy edge.`);
      }
    }
  }
  return state;
}

function lowHealthTransitions(beforeState, afterState) {
  const rows = [];
  for (const before of beforeState?.combatants || []) {
    if (before.side !== 'ally' || before.kind !== 'genin' || before.hp <= 0) continue;
    const after = actorById(afterState, before.id);
    if (!after) continue;
    const beforeRatio = before.hp / Math.max(1, before.maxHp);
    const afterRatio = after.hp / Math.max(1, after.maxHp);
    const crossedLow = beforeRatio > LOW_HP_THRESHOLD && afterRatio <= LOW_HP_THRESHOLD;
    const knockedOut = before.hp > 0 && after.hp <= 0;
    if (crossedLow || knockedOut) rows.push({ before, after, knockedOut });
  }
  return rows;
}

function triggerProtectiveRelationshipReactions(beforeState, afterState) {
  let state = afterState;
  for (const transition of lowHealthTransitions(beforeState, state)) {
    const wounded = transition.after;
    for (const protector of livingGenin(state)) {
      if (protector.id === wounded.id) continue;
      const relation = protector.relationshipCombat?.toward?.[wounded.id];
      if (!relation) continue;
      const naturallyProtective = ['Protective', 'Loyal'].includes(coreTrait(protector));
      if (relation.trust < 50 && !naturallyProtective) continue;

      const multiplier = relation.trust >= 80 ? 0.34 : relation.trust >= 65 ? 0.38 : naturallyProtective ? 0.42 : 0.44;
      const effect = {
        id: `protective-${protector.id}-${wounded.id}-${state.round}`,
        type: 'protective-instinct',
        label: 'Protective Instinct',
        towardId: wounded.id,
        towardName: wounded.name,
        protectMultiplier: multiplier,
        resolveBonus: 7,
        expiresAfterAction: true,
        startedRound: state.round,
        expiresRound: Number(state.round || 1) + 1
      };
      state = addOrReplaceEffect(state, protector.id, effect);
      state = addRelationshipEvent(state, {
        id: `reaction-protective-${protector.id}-${wounded.id}-${state.round}-${(state.relationshipEvents || []).length}`,
        type: 'protective-instinct',
        fromId: protector.id,
        fromName: protector.name,
        towardId: wounded.id,
        towardName: wounded.name,
        trigger: transition.knockedOut ? 'Trusted teammate knocked out' : 'Trusted teammate badly hurt',
        note: `${protector.name}'s attention snaps toward ${wounded.name} as the situation turns dangerous.`,
        round: state.round
      }, `PROTECTIVE INSTINCT — ${protector.name} reacts to ${wounded.name}'s condition. Protecting ${wounded.name} on the next action will be more effective.`);
    }
  }
  return state;
}

function applyRelationshipCoverAdjustment(referenceState, afterState) {
  let state = afterState;
  for (const before of referenceState?.combatants || []) {
    const cover = before.relationshipCover;
    if (!cover || !before.guarding || before.hp <= 0) continue;
    const after = actorById(state, before.id);
    if (!after || after.hp >= before.hp || after.guarding) continue;
    const resolved=Number(after.coverResolvedCount||0)>Number(before.coverResolvedCount||0);

    const observedDamage = Math.max(0, before.hp - after.hp);
    const multiplier = clamp(Number(cover.multiplier || 0.5), 0.3, 0.5);
    const desiredDamage = Math.max(1, Math.round(observedDamage * (multiplier / 0.5)));
    const refund = resolved?Number(after.coverResolvedSaved||0):Math.max(0, observedDamage - desiredDamage);
    if (!refund) continue;

    state = {
      ...state,
      combatants: state.combatants.map(actor => actor.id !== after.id ? actor : ({
        ...actor,
        hp: resolved?actor.hp:clamp(actor.hp + refund, 0, actor.maxHp),
        relationshipCover: null
      }))
    };
    state = addRelationshipEvent(state, {
      id: `reaction-cover-${cover.sourceId}-${after.id}-${state.round}-${(state.relationshipEvents || []).length}`,
      type: 'trusted-cover',
      fromId: cover.sourceId,
      fromName: cover.sourceName,
      towardId: after.id,
      towardName: after.name,
      trigger: 'Trusted Protect absorbs a hit',
      note: `${cover.sourceName}'s coordination with ${after.name} turns a normal cover into a stronger defensive response.`,
      round: state.round
    }, `TRUSTED COVER — ${cover.sourceName}'s coordination with ${after.name} softens another ${refund} damage.`);
  }
  return state;
}

function finalizeRelationshipStep(beforeState, referenceForCover, afterState, actingActorId = null) {
  let state = applyRelationshipCoverAdjustment(referenceForCover || beforeState, afterState);
  state = triggerOffensiveRelationshipReactions(beforeState, state);
  state = triggerProtectiveRelationshipReactions(beforeState, state);
  if (actingActorId) state = consumeActingEffects(state, actingActorId);
  return pruneExpiredEffects(state);
}

export const actionById = timeline.actionById;
export const getAvailableItems = timeline.getAvailableItems;
export const getItemPreview = timeline.getItemPreview;
export const getCastProjection = timeline.getCastProjection;
export const getTimelineEntries = timeline.getTimelineEntries;
export const getCurrentActor = timeline.getCurrentActor;

export function getAvailableActions(actor,state=null) {
  const rows = timeline.getAvailableActions(actor,state);
  const effects = actor?.relationshipEffects || [];
  if (!effects.length) return rows;
  const labels = effects.map(effect => effect.label).filter(Boolean).join(' · ');
  const accuracyBonus = effectAccuracyBonus(actor);
  return rows.map(row => ({
    ...row,
    description: `${row.description}${labels ? ` Relationship state: ${labels}${accuracyBonus && row.targetType === 'enemy' ? ` (+${accuracyBonus} accuracy on the next attack)` : ''}.` : ''}`
  }));
}

export function getActionPreview(state, actorId, actionId, targetId, options) {
  const prepared = prepareActorForRelationshipEffects(state, actorId);
  const preview = timeline.getActionPreview(prepared, actorId, actionId, targetId, options);
  if (!preview) return preview;
  const actor = actorById(state, actorId);
  const effects = actor?.relationshipEffects || [];
  return {
    ...preview,
    relationshipEffects: effects.map(effect => effect.label).filter(Boolean),
    relationshipAccuracyBonus: effectAccuracyBonus(actor)
  };
}

export function playerAct(inputState, actionId, targetId) {
  const before = pruneExpiredEffects(inputState);
  const actor = timeline.getCurrentActor(before);
  if (!actor || actor.side !== 'ally' || actor.casting) return before;

  if(actor.actions?.find(a=>a.id===actionId)?.effect==='pivot'){
    const after=timeline.playerAct(before,actionId,targetId);
    // Recovery keeps the same opportunity; reserve relationship bonuses for
    // the real action. A control-induced skipped turn still settles normally.
    return after.combatants.find(a=>a.id===actor.id)?.conditionTurn===actor.conditionTurn
      ?after:finalizeRelationshipStep(before,before,after,actor.id);
  }

  const overreach = relationshipOverreach(actor, actionId);
  const requestedActionId = overreach?.id || actionId;
  const prepared = prepareActorForRelationshipEffects(before, actor.id);
  let after = timeline.playerAct(prepared, requestedActionId, targetId);

  if (overreach) {
    after = addRelationshipEvent(after, {
      id: `relationship-overreach-${actor.id}-${before.round}-${(before.relationshipEvents || []).length}`,
      type: 'relationship-overreach',
      fromId: actor.id,
      fromName: actor.name,
      towardId: activeRivalryEffect(actor)?.sourceId || JONIN_ID,
      towardName: activeRivalryEffect(actor)?.sourceName || 'Player Jonin',
      trigger: activeRivalryEffect(actor) ? 'Competitive overreach' : 'Relationship strain',
      note: activeRivalryEffect(actor)
        ? `${actor.name} pushes for a bigger attack while trying to answer a rival's performance.`
        : `${actor.name} acts outside the original command as relationship strain gets in the way of coordination.`,
      round: before.round
    }, `COMPETITIVE OVERREACH — ${actor.name} abandons the original action and reaches for ${overreach.label}.`);
  } else {
    after = suppressImpulseThroughCommandConfidence(before, prepared, actor, actionId, targetId, after);
  }

  after = restoreActorTransientFields(after, before, actor.id);
  return finalizeRelationshipStep(before, before, after, actor.id);
}

export function playerUseItem(inputState, itemId, targetId) {
  const before = pruneExpiredEffects(inputState);
  const actor = timeline.getCurrentActor(before);
  if (!actor || actor.side !== 'ally' || actor.casting) return before;
  const after = timeline.playerUseItem(before, itemId, targetId);
  return finalizeRelationshipStep(before, before, after, actor.id);
}

export function playerTerrainFollowup(inputState, request) {
  const before = pruneExpiredEffects(inputState);
  const actor = timeline.getCurrentActor(before);
  if (!actor || actor.id !== request?.actorId || actor.side !== 'ally') return inputState;
  const prepared = prepareActorForRelationshipEffects(before, actor.id);
  const after = timeline.playerTerrainFollowup(prepared, request);
  if (after === prepared) return inputState;
  return finalizeRelationshipStep(before, before, restoreActorTransientFields(after, before, actor.id), actor.id);
}

export const playerCancelTerrainFollowup = timeline.playerCancelTerrainFollowup;

export function playerQueuedFusion(inputState, command, choice) {
  const before = pruneExpiredEffects(inputState);
  const actor = timeline.getCurrentActor(before);
  if (!actor || actor.side !== 'ally') return inputState;
  const after = timeline.playerQueuedFusion(before, command, choice);
  if (after === before) return inputState;
  return command === 'cancel' ? after : finalizeRelationshipStep(before, before, after, actor.id);
}

export function advanceEnemies(inputState) {
  const before = pruneExpiredEffects(inputState);
  const after = timeline.advanceEnemies(before);
  return finalizeRelationshipStep(before, before, after, null);
}

export function completeManualTurn(beforeState, steppedState) {
  const before = pruneExpiredEffects(beforeState);
  const actor = timeline.getCurrentActor(before);
  const after = timeline.completeManualTurn(before, steppedState);
  return finalizeRelationshipStep(before, steppedState, after, actor?.id || null);
}

export function createCombat(runInput) {
  const run = ensureRelationshipState(runInput);
  return decorateCombatWithRelationships(run, timeline.createCombat(run));
}

export function restartCombat(runInput) {
  return advanceEnemies(createCombat(runInput));
}
