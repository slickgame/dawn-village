import { routeFieldState } from './routeFieldState.js';
import { recoveryGearPassive, recordFieldGearPassive } from './fieldGearPassives.js';

export const ROUTE_RECOVERY_BALANCE = { resourceFraction: .05, fatigue: 5 };

function recoveryDevelopment(run, actorId) {
  return actorId === 'player-jonin'
    ? run.jonin
    : run.squad.find(member => member.id === actorId)?.development;
}

function metric(resource, before, max, delta) {
  return { resource, before, after: before + delta, max, delta };
}

export function previewRouteRecovery(run, resting = true) {
  const { resourceFraction, fatigue: fatigueLimit } = ROUTE_RECOVERY_BALANCE;
  const field = routeFieldState(run);
  const planned = new Set();
  return field.actors.map(actor => {
    const available = actor.hp > 0;
    const receivesRest = resting && available;
    const fatigue = Number(recoveryDevelopment(run, actor.id)?.fatigue || 0);
    const hpGain = receivesRest ? Math.min(actor.maxHp - actor.hp, Math.ceil(actor.maxHp * resourceFraction)) : 0;
    const chakraGain = receivesRest ? Math.min(actor.maxChakra - actor.chakra, Math.ceil(actor.maxChakra * resourceFraction)) : 0;
    const fatigueChange = receivesRest ? -Math.min(fatigue, fatigueLimit) : 0;
    const healing = receivesRest && recoveryGearPassive(field, actor, 'hp', actor.maxHp - actor.hp - hpGain, planned);
    const unwinding = receivesRest && recoveryGearPassive(field, actor, 'fatigue', fatigue + fatigueChange, planned);
    const gearPassives = [healing, unwinding].filter(Boolean);
    for (const effect of gearPassives) planned.add(effect.itemId);
    return {
      id: actor.id,
      name: actor.name,
      available,
      metrics: [
        metric('hp', actor.hp, actor.maxHp, hpGain + (healing?.amount || 0)),
        metric('chakra', actor.chakra, actor.maxChakra, chakraGain),
        metric('fatigue', fatigue, 100, fatigueChange - (unwinding?.amount || 0)),
      ],
      ...(gearPassives.length && { gearPassives }),
    };
  });
}

export function restRouteSquad(run) {
  const recovery = previewRouteRecovery(run);
  const field = routeFieldState(run);
  const actors = field.actors;
  const fatigueById = new Map();
  recovery.forEach(({ id, available, metrics: [hp, chakra, fatigue], gearPassives = [] }, index) => {
    if (!available) return;
    actors[index].hp = hp.after;
    actors[index].chakra = chakra.after;
    fatigueById.set(id, fatigue.after);
    for (const effect of gearPassives) recordFieldGearPassive(field, effect);
  });
  // A freshly deployed actor can reference its original campaign owner until the first reload.
  // Replace owners to leave the deployment snapshot identical on either side of that reload.
  if (run.jonin && fatigueById.has('player-jonin')) run.jonin = { ...run.jonin, fatigue: fatigueById.get('player-jonin') };
  run.squad = run.squad.map(owner => owner.development && fatigueById.has(owner.id)
    ? { ...owner, development: { ...owner.development, fatigue: fatigueById.get(owner.id) } } : owner);
  return recovery;
}
