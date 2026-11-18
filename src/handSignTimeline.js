import { illusionStat } from './illusionStats.js';
import { settleTerrainFollowup } from './terrainFollowups.js';

const HAND_SIGN_COUNTS = {
  'Chakra Focus': 0,
  'Projected Strike': 2,
  'Chakra Burst': 4,
  'Ember Shot': 4,
  'Cinder Veil': 4,
  'Water Bullet': 4,
  'Flowing Guard': 3,
  'Wind Cutter': 4,
  'Gale Step': 2,
  'Stone Spear': 5,
  'Earthen Guard': 4,
  'Spark Needle': 3,
  'Flash Step': 2,
  'False Sound': 2,
  'Distracting Image': 3,
  'Minor Veil': 2,
  'Clone Technique': 1,
  Transformation: 2,
  Substitution: 1
};

const RANK_COMPLEXITY = { E: 0, D: 8, C: 14, B: 20, A: 28, S: 36 };

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function studentBaseline(student) {
  const stats = student?.hidden?.attributes || {};
  const disciplines = student?.hidden?.disciplineAptitudes || {};
  const control = Number(stats.Control || 50);
  const agility = Number(stats.Agility || 50);
  const ninjutsu = Number(disciplines.Ninjutsu || 50);
  return clamp(Math.round(control * 0.5 + agility * 0.15 + ninjutsu * 0.35), 30, 82);
}

export function ensureHandSignGrowthState(run) {
  if (!run) return run;
  return {
    ...run,
    jonin: {
      ...run.jonin,
      handSignSpeed: Number(run.jonin?.handSignSpeed || 78),
      handSignTrainingXp: Number(run.jonin?.handSignTrainingXp || 0)
    },
    squad: (run.squad || []).map(student => ({
      ...student,
      development: {
        ...student.development,
        handSignSpeed: Number(student.development?.handSignSpeed || studentBaseline(student)),
        handSignTrainingXp: Number(student.development?.handSignTrainingXp || 0)
      }
    }))
  };
}

export function handSignCountForAction(action) {
  if (!action) return 0;
  if(Number.isInteger(action.handSigns)&&action.handSigns>=0)return action.handSigns;
  if (HAND_SIGN_COUNTS[action.label] != null) return HAND_SIGN_COUNTS[action.label];
  if (action.category === 'Taijutsu' || action.category === 'Weapon Arts' || action.category === 'Tactics') return 0;
  if ((action.cost || 0) <= 0) return 0;
  if (action.category === 'Ninjutsu' || action.category === 'Genjutsu' || action.category === 'Medical' || action.category === 'Special') {
    if (action.rank === 'E') return 1;
    if (action.rank === 'D') return 3;
    if (action.rank === 'C') return 5;
    if (action.rank === 'B') return 7;
    if (action.rank === 'A') return 10;
    if (action.rank === 'S') return 14;
    return 3;
  }
  return 0;
}

export function handSignSpeedForActor(actor) {
  if (!actor) return 50;
  const persisted = actor.kind === 'genin'
    ? actor.sourceStudent?.development?.handSignSpeed
    : actor.kind === 'jonin'
      ? actor.jonin?.handSignSpeed
      : actor.handSignSpeed;
  if (Number.isFinite(Number(persisted)) && Number(persisted) > 0) return clamp(Number(persisted), 20, 100);
  const control = Number(actor.stats?.Control || 50);
  const agility = Number(actor.stats?.Agility || 50);
  return clamp(Math.round(control * 0.7 + agility * 0.3), 25, 90);
}

function proficiencyScore(action) {
  return Number(action?.proficiency?.score || 0);
}

export function castProfileForAction(actor, action) {
  const signs = handSignCountForAction(action);
  const speed = handSignSpeedForActor(actor);
  if (signs <= 0) {
    return {
      handSigns: 0,
      effectiveSigns: 0,
      handSignSpeed: speed,
      delaySteps: 0,
      burden: 'None',
      requiresCast: false
    };
  }

  const proficiency = proficiencyScore(action);
  const optimization = clamp(proficiency * 0.0022, 0, 0.22);
  const effectiveSigns = Math.max(0.5, signs * (1 - optimization));
  const signsPerStep = 1 + speed / 40;
  const delaySteps = Math.max(0, Math.ceil(effectiveSigns / signsPerStep) - 1);
  const burden = delaySteps <= 0 ? 'Immediate' : delaySteps === 1 ? 'Short' : delaySteps === 2 ? 'Moderate' : delaySteps <= 4 ? 'Long' : 'Very Long';

  return {
    handSigns: signs,
    effectiveSigns: Number(effectiveSigns.toFixed(1)),
    handSignSpeed: Math.round(speed),
    delaySteps,
    burden,
    requiresCast: delaySteps > 0
  };
}

export function decorateActionWithHandSigns(actor, action) {
  if (!action) return action;
  return { ...action, handSignCast: castProfileForAction(actor, action) };
}

export function projectedTimeline(state, proposed = null, limit = 12) {
  if (!state?.combatants?.length || !state.order?.length) return [];
  const living = new Map(state.combatants.filter(actor => actor.hp > 0).map(actor => [actor.id, actor]));
  const entries = [];
  const futureActors = [];
  let cursor = state.turnIndex;
  let wraps = 0;

  while (futureActors.length < limit + 6 && wraps < 4) {
    if (cursor >= state.order.length) {
      cursor = 0;
      wraps += 1;
    }
    const actor = living.get(state.order[cursor]);
    cursor += 1;
    if (actor) futureActors.push(actor);
  }

  const proposedActorId = proposed?.actorId || null;
  const proposedLabel = proposed?.label || null;
  const proposedDelay = Number(proposed?.delaySteps || 0);
  const proposedExecutionAfter = proposedActorId && proposedDelay > 0 ? proposedDelay : null;

  const pending = state.combatants
    .filter(actor => actor.hp > 0 && actor.casting)
    .map(actor => ({
      actor,
      label: actor.casting.publicLabel||actor.casting.label,
      remaining: Math.max(0, Number(actor.casting.remainingSteps || 0))
    }));

  for (const cast of pending.filter(cast => cast.remaining === 0)) {
    entries.push({ type: 'cast', actor: cast.actor, label: cast.label, existing: true });
  }

  let futureStep = 0;
  for (const actor of futureActors) {
    if (entries.length >= limit) break;
    entries.push({
      type: 'actor',
      actor,
      casting: !!actor.casting,
      label: actor.casting?.publicLabel||actor.casting?.label || null
    });

    // Existing casts count the current action; proposed casts exclude their own preparation.
    for (const cast of pending) {
      if (cast.remaining > 0 && cast.remaining - 1 === futureStep) {
        entries.push({ type: 'cast', actor: cast.actor, label: cast.label, existing: true });
      }
    }

    if (proposedExecutionAfter != null && futureStep === proposedExecutionAfter) {
      const proposedActor = living.get(proposedActorId);
      if (proposedActor) entries.push({ type: 'cast', actor: proposedActor, label: proposedLabel, proposed: true });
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

export function castStability(actor, cast) {
  return .42*illusionStat(actor,'Resolve') + .38*illusionStat(actor,'Control') + .2*Number(cast?.proficiencyScore||0);
}
export function castRiderInterruptChance(actor, execution, power) {
  return Math.round(clamp(35 + 1.25 * (execution - castStability(actor, actor.casting)) + power, 10, 90));
}

export function interruptionChanceForCast(actor, cast, damage, afterActor = actor) {
  if (!actor?.casting || damage <= 0) return 0;
  const hpSeverity = clamp(damage / Math.max(1, actor.maxHp), 0, 1);
  const resolve = illusionStat(afterActor || actor,'Resolve');
  const control = illusionStat(afterActor || actor,'Control');
  const proficiency = Number(cast?.proficiencyScore || 0);
  const rankPressure = RANK_COMPLEXITY[cast?.rank] || 8;
  const disruption = afterActor?.weakened > 0 ? 12 : 0;
  const pressure = 28 + hpSeverity * 125 + rankPressure + disruption;
  const resistance = resolve * 0.28 + control * 0.24 + proficiency * 0.28;
  return Math.round(clamp(pressure - resistance, 5, 92));
}

export function interruptionRefund(cast) {
  const total = Math.max(1, Number(cast?.totalSteps || 1));
  const remaining = clamp(Number(cast?.remainingSteps || 0), 0, total);
  const progress = clamp((total - remaining) / total, 0, 1);
  const proficiency = clamp(Number(cast?.proficiencyScore || 0), 0, 100);
  const wasteRatio = clamp(0.28 + progress * 0.28 - proficiency * 0.0012, 0.12, 0.52);
  const reserved = Math.max(0, Number(cast?.reservedChakra || 0));
  const wasted = Math.round(reserved * wasteRatio);
  const chakraRefund = Math.max(0, reserved - wasted);
  const gaugeRefundSlots = progress >= 0.66 ? 1 : progress >= 0.33 ? 2 : 3;
  return { progress, wasted, chakraRefund, gaugeRefundSlots };
}

function insertGaugeRefund(state, actorId, slots) {
  if (state.gauge) {
    const currentTime = Math.min(...state.combatants.filter(actor=>actor.hp>0).map(actor=>state.gauge.readyAt[actor.id]??Infinity));
    const at = Math.min(state.gauge.readyAt[actorId] ?? Infinity, currentTime + .25*Math.max(1,slots));
    return {...state,gauge:{...state.gauge,readyAt:{...state.gauge.readyAt,[actorId]:at}}};
  }
  const order = [...state.order];
  const existing = order.findIndex((id,index)=>index>=state.turnIndex && id===actorId);
  if (existing>=0) order.splice(existing,1);
  order.splice(Math.min(order.length,state.turnIndex+Math.max(1,slots)),0,actorId);
  return {...state,order};
}

export function refundInterruptedCast(state, actorId) {
  const actor = state.combatants.find(candidate=>candidate.id===actorId);
  if (!actor?.casting) return state;
  const cast = actor.casting;
  const refund = interruptionRefund(cast);
  const next = {
    ...state,
    combatants:state.combatants.map(candidate=>candidate.id!==actorId?candidate:{
      ...candidate, chakra:clamp(candidate.chakra+refund.chakraRefund,0,candidate.maxChakra),
      casting:null, reservedChakra:0, pose:candidate.hp<=0?'ko':'hitLight',
    }),
    log:[...(state.log||[]), `${actor.name}'s ${cast.publicLabel||cast.label} is interrupted! ${refund.chakraRefund} reserved Chakra returns; ${refund.wasted} Chakra is lost.`].slice(-18),
  };
  const scheduled = actor.hp>0 ? insertGaugeRefund(next,actorId,refund.gaugeRefundSlots) : next;
  if (!cast.terrainFollowupId) return scheduled;
  const settlement = settleTerrainFollowup(scheduled,cast.terrainFollowupId,{interrupted:true,reason:'Hand signs interrupted.'});
  return settlement.ok ? settlement.state : scheduled;
}


