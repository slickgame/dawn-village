import {advanceGauge,endConditionTurn} from './combatConditions.js';
import { castProfileForAction } from './handSignTimeline.js';
// Share execution ordering; forecasts must not repeat an obsolete previous-round order.
export function rebuildTimelineOrder(combatants) {
 const score = actor => (actor.stats?.Agility || 0) + (actor.stats?.Perception || 0) * .35;
 return (combatants || []).filter(actor => actor.hp > 0&&!actor.noIndependentTurn)
  .sort((a,b) => score(b)-score(a) || a.id.localeCompare(b.id)).map(actor => actor.id);
}
export function projectedTimeline(state, proposed = null, limit = 12) {
  if (!state?.combatants?.length || !state.order?.length) return [];
  const living = new Map(state.combatants.filter(actor => actor.hp > 0&&!actor.noIndependentTurn).map(actor => [actor.id, actor]));
  const entries = [];
  const futureActors = [];
  let cursor = state.turnIndex;
  let order = state.order;
  let wraps = 0;

  if (state.gauge) {
    let simulation = structuredClone(state);
    while (futureActors.length < limit + 6) {
      const actor = simulation.combatants.find(member => member.id === simulation.order[simulation.turnIndex]);
      if (!actor) break;
      const clock = Math.max(simulation.gauge.clock || 0, simulation.gauge.readyAt[actor.id] || 0);
      futureActors.push({ actor, clock });
      const ended = endConditionTurn(actor, actor);
      ended.actor.hp = actor.hp;
      simulation = advanceGauge(simulation, {
        ...simulation, combatants: simulation.combatants.map(member => member.id === actor.id ? ended.actor : member)
      }, actor.id);
    }
  } else {
  while (futureActors.length < limit + 6 && wraps < 4) {
    if (cursor >= order.length) {
      order = rebuildTimelineOrder(state.combatants);
      cursor = 0;
      wraps += 1;
    }
    const actor = living.get(order[cursor]);
    cursor += 1;
    if (actor) futureActors.push({ actor });
  }
  }

  const proposedActorId = proposed?.actorId || null;
  const proposedLabel = proposed?.label || null;
  const proposedDelay = Number(proposed?.delaySteps || 0);
  const proposedExecutionAfter = proposedActorId && proposedDelay > 0 ? proposedDelay : null;

  const pending = state.combatants
    .filter(actor => actor.hp > 0&&!actor.noIndependentTurn && actor.casting)
    .map(actor => ({
      actor,
      label: actor.casting.label,
      remaining: Math.max(0, Number(actor.casting.remainingSteps || 0))
    }));

  for (const cast of pending.filter(cast => cast.remaining === 0)) {
    entries.push({type: 'cast', actor: cast.actor, label: cast.label, existing: true});
  }
  let futureStep = 0;
  for (const { actor, clock } of futureActors) {
    if (entries.length >= limit) break;
    entries.push({
      type: 'actor',
      actor,
      casting: !!actor.casting,
      label: actor.casting?.label || null,
      clock,
    });

    // Existing casts count the current action; proposed casts exclude their own preparation.
    for (const cast of pending) {
      if (cast.remaining > 0 && cast.remaining - 1 === futureStep) {
        entries.push({ type: 'cast', actor: cast.actor, label: cast.label, existing: true });
      }
    }

    if (proposedExecutionAfter != null && futureStep === proposedExecutionAfter) {
      const proposedActor = living.get(proposedActorId);
      if (proposedActor) entries.push({ type: 'cast', actor: proposedActor, label: proposedLabel, proposed: true, clock });
    }

    futureStep += 1;
  }

  if (proposedExecutionAfter != null && !entries.some(entry => entry.type === 'cast' && entry.proposed)) {
    const proposedActor = living.get(proposedActorId);
    if (proposedActor && entries.length < limit) entries.push({ type: 'cast', actor: proposedActor, label: proposedLabel, proposed: true });
  }

  return entries.slice(0, limit);
}

export function castProjectionForAction(state, actor, action) {
  if (!state || !actor || !action) return null;
  const cast = castProfileForAction(actor, action);
  const entries = projectedTimeline(state, cast.delaySteps > 0 ? {
    actorId: actor.id,
    label: action.label,
    delaySteps: cast.delaySteps
  } : null, 12);

  let enemiesBefore = [];
  if (cast.delaySteps > 0) {
    const futureActors = entries.filter(entry => entry.type === 'actor').slice(1, cast.delaySteps + 1);
    enemiesBefore = futureActors.filter(entry => entry.actor.side !== actor.side).map(entry => entry.actor);
  }

  return {
    ...cast,
    entries,
    enemiesBefore,
    interruptionRisk: enemiesBefore.length > 0,
    executionAfter: cast.delaySteps
  };
}


