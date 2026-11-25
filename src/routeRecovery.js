import { routeFieldState } from './routeFieldState.js';

function recoveryDevelopment(run, actorId) {
  return actorId === 'player-jonin'
    ? run.jonin
    : run.squad.find(member => member.id === actorId)?.development;
}

function metric(resource, before, max, delta) {
  return { resource, before, after: before + delta, max, delta };
}

export function previewRouteRecovery(run, resting = true) {
  return routeFieldState(run).actors.map(actor => {
    const available = actor.hp > 0;
    const receivesRest = resting && available;
    const fatigue = Number(recoveryDevelopment(run, actor.id)?.fatigue || 0);
    const hpGain = receivesRest ? Math.min(actor.maxHp - actor.hp, Math.ceil(actor.maxHp * .05)) : 0;
    const chakraGain = receivesRest ? Math.min(actor.maxChakra - actor.chakra, Math.ceil(actor.maxChakra * .05)) : 0;
    const fatigueChange = receivesRest ? -Math.min(fatigue, 5) : 0;
    return {
      id: actor.id,
      name: actor.name,
      available,
      metrics: [
        metric('hp', actor.hp, actor.maxHp, hpGain),
        metric('chakra', actor.chakra, actor.maxChakra, chakraGain),
        metric('fatigue', fatigue, 100, fatigueChange),
      ],
    };
  });
}

export function restRouteSquad(run) {
  const recovery = previewRouteRecovery(run);
  const actors = routeFieldState(run).actors;
  recovery.forEach(({ id, available, metrics: [hp, chakra, fatigue] }, index) => {
    if (!available) return;
    actors[index].hp = hp.after;
    actors[index].chakra = chakra.after;
    const development = recoveryDevelopment(run, id);
    if (development) development.fatigue = fatigue.after;
  });
  return recovery;
}
