import { applyCondition, meterSpeed, removeCondition } from './combatConditions.js';
import { FORMATION_BANDS, formationBandOf, formationMovementBlocked } from './formation.js';
import { applyInstantDelay } from './instantDelay.js';
import { effectiveValue } from './medicalMath.js';
import { consumeSealingAnchor, sealingAnchorReady, suppressedOutput } from './sealing.js';
import { sensoryVisibleTo } from './sensory.js';
import { moveThroughWindPath, windPath } from './windMovement.js';
import { minorWaterBurn } from './canonicalWater.js';

const distance = (a, b) => Math.abs(FORMATION_BANDS.indexOf(formationBandOf(a)) - FORMATION_BANDS.indexOf(formationBandOf(b)));
const bounded = (chance, low = 10, high = 90) => Math.round(Math.max(low, Math.min(high, chance)));
const active = (actor, key) => actor?.conditions?.[key]?.remaining > 0 ? actor.conditions[key] : null;
const precision = actor => (effectiveValue(actor.stats?.Control) * .55 + effectiveValue(actor.stats?.Chakra) * .25 + effectiveValue(actor.stats?.Perception) * .2) * suppressedOutput(actor);
const massPenalty = target => ({ Giant: 30, Large: 15 })[target.summonSize || target.size] || 0;
const upkeepCost = 4;

const command = {
  category: 'Ninjutsu', type: 'Ninjutsu', tab: 'Ninjutsu', menu: 'Fight', targetType: 'self', formula: 'support',
  pose: 'ninjutsu', accuracyBase: 100, basePower: 0, handSigns: 0, tags: ['Ninjutsu'],
  canonicalWater: true, waterPrisonCommand: true
};
const maintenance = {
  ...command, id: 'maintain-water-prison', label: 'Maintain Water Prison', cost: upkeepCost, effect: 'maintain-water-prison',
  description: 'Spend your action and 4 base Chakra to keep the current Water Prison active.'
};
const release = {
  ...command, id: 'release-water-prison', label: 'Release Water Prison', cost: 0, effect: 'release-water-prison',
  description: 'End the current Water Prison and spend this action for no Chakra.'
};
const escape = {
  ...command, id: 'escape-water-prison', label: 'Escape Water Prison', cost: 0, effect: 'escape-water-prison',
  description: 'Spend your action to attempt escape with Strength, Resolve and Control. Attempts get easier as the cage destabilizes.'
};

export function waterPrisonCommands(actor) {
  if (active(actor, 'water-prison')) return [escape];
  if (active(actor, 'water-prison-channel')) return [maintenance, release];
  return [];
}

export function waterPrisonActionBlocked(actor, actionId = null) {
  const options = waterPrisonCommands(actor);
  return options.length > 0 && !options.some(action => action.id === actionId);
}

export function prepareWaterAction(actor, action) {
  if (action?.id !== 'water-whip') return action;
  const mode = action.committedWaterWhipMode || actor?.waterWhipMode || 'strike';
  return mode === 'tether'
    ? { ...action, committedWaterWhipMode: 'tether', basePower: 0, effect: 'water-whip-tether', formula: 'support' }
    : { ...action, committedWaterWhipMode: 'strike' };
}

export function waterTargetValid(actor, target, action) {
  if (!action?.canonicalWater || action.waterPrisonCommand || action.id === 'water-bullet') return true;
  if (!actor || !target || target.hp <= 0 || target.incapacitated) return false;
  if (action.id === 'flowing-guard-current') return target.side === actor.side && target.kind !== 'puppet' && distance(actor,target) <= 1;
  if (target.side === actor.side || !sensoryVisibleTo(actor,target)) return false;
  if (action.id === 'water-prison') {
    return distance(actor,target) <= 1 && target.kind !== 'puppet' && !target.controlImmune &&
      !active(target,'water-prison') && !active(target,'water-prison-channel') && target.casting?.interruptible!==false &&
      target.casting?.rolledAction?.interruptible!==false&&!target.casting?.rolledAction?.uninterruptible;
  }
  return true;
}

export function waterDisplacementTo(state, target, direction) {
  const step = direction === 'Front' ? -1 : 1;
  const to = FORMATION_BANDS[FORMATION_BANDS.indexOf(formationBandOf(target)) + step];
  if (!to || target.anchored || active(target,'anchored') || target.forcedMovementImmune ||
      target.forcedFormationMovementBlocked || formationMovementBlocked(target,{forced:true}) || !windPath(state,target,to)) return null;
  return to;
}

const tetherChance = (actor, target, action) => target.controlImmune ? 0 : bounded(Number(action.accuracyBase) + .55 *
  (precision(actor) - (.45 * effectiveValue(target.stats?.Strength) + .35 * effectiveValue(target.stats?.Agility) +
      .2 * effectiveValue(target.stats?.Resolve))) - massPenalty(target));

export function resolveWaterDisplacement(state, target, direction, action, logs, roll = Math.random) {
  if (target.hp <= 0) return;
  const to = waterDisplacementTo(state,target,direction);
  const sealed = to && sealingAnchorReady(target) && consumeSealingAnchor(target,logs);
  if (to && !sealed && moveThroughWindPath(state,target,to,logs,roll)) {
    logs.push(`${action.label} ${direction === 'Front' ? 'pulls' : 'pushes'} ${target.name} to ${formationBandOf(target)}.`);
    return;
  }
  const delay = applyInstantDelay(state.gauge,target,10,meterSpeed(target));
  logs.push(delay ? `${target.name} cannot move: ${action.label} applies Delay ${delay}.` : `${target.name} cannot be displaced.`);
}

const escapeResistance = actor => .4 * effectiveValue(actor.stats?.Strength) + .35 * effectiveValue(actor.stats?.Resolve) + .25 * effectiveValue(actor.stats?.Control);
const initialChance = (actor, target, action) => bounded(action.accuracyBase + .6 * (precision(actor) - escapeResistance(target)) - massPenalty(target));
const escapeChance = actor => {
  const cage = active(actor,'water-prison');
  return bounded(42 + .85 * (escapeResistance(actor) - cage.strength) + cage.attempts * 15, 15, 90);
};

export function waterActionPreview(state, actor, target, action) {
  if (!action?.canonicalWater) return null;
  if (action.effect === 'flowing-guard-current') return { hitChance:100, supportLabel:'Direct ranged and Fire damage −25% for 2 recipient turns', interactionLabel:minorWaterBurn(target) ? 'Rinses the patient’s minor Burn now.' : 'Rinses minor Burn when present.' };
  if (action.effect === 'water-whip-tether') {
    const to = sealingAnchorReady(target) ? null : waterDisplacementTo(state,target,'Front');
    return { hitChance:tetherChance(actor,target,action), supportLabel:to ? `Pull to ${to}` : 'Delay 10 if the tether wins', interactionLabel:'Independent restraint contest · zero damage · Wet on success.' };
  }
  if (action.effect === 'water-prison') return {hitChance:initialChance(actor,target,action),supportLabel:'Water Prison for up to 3 captive turns',interactionLabel:'Short wind-up · escape contest each captive action · caster maintains for 4 base Chakra or releases.'};
  if (action.id === escape.id) return {hitChance:escapeChance(actor),supportLabel:'Strength, Resolve and Control contest to escape your Water Prison.'};
  if (action.id === release.id || action.id === maintenance.id) return {hitChance:100,supportLabel:action.description};
  return null;
}

export function waterHitRead(state, target, action) {
  if (action.id === 'surging-current') {
    const to = sealingAnchorReady(target) ? null : waterDisplacementTo(state,target,'Back');
    return `Wet on hit · ${to ? `Push to ${to}` : 'Delay 10 if displacement is blocked'} · Wet boosts the next Lightning hit.`;
  }
  if (action.id === 'water-bullet') return 'Wet on hit · minor Burn is rinsed · Wet boosts the next Lightning hit.';
  return null;
}

const wet = target => applyCondition(target,'wet','water',{turns:Math.max(3,Number(target.conditions?.wet?.remaining||0))});
const minorDouse = target => minorWaterBurn(target) ? removeCondition(target,'burn') : target;

export function resolveWaterSupport({ state, actor, target, action, logs, roll = Math.random }) {
  switch(action.effect) {
    case 'flowing-guard-current':
      Object.assign(target,applyCondition(minorDouse(target),'flowing-guard-current','water',{power:.25,turns:2}));
      logs.push(`${target.name} is sheltered by Flowing Guard: Current.`);
      return true;
    case 'water-whip-tether':
      if (roll()*100 < tetherChance(actor,target,action)) {
        Object.assign(target,wet(target));
        resolveWaterDisplacement(state,target,'Front',action,logs,roll);
      } else logs.push(`${target.name} resists Water Whip’s tether.`);
      return true;
    case 'water-prison':
      if (roll()*100 < initialChance(actor,target,action)) {
        const link=Number(target.conditionRevision||0)+2;
        const cage={link,casterId:actor.id,casterBand:formationBandOf(actor),targetBand:formationBandOf(target),strength:precision(actor),attempts:0,voluntaryOnly:true};
        Object.assign(target,applyCondition(wet(target),'water-prison','water',{...cage,turns:3}));
        Object.assign(actor,applyCondition(actor,'water-prison-channel','water',{link,targetId:target.id,heldFromHp:actor.hp,turns:999}));
        logs.push(`${actor.name} traps ${target.name} in Water Prison.`);
      } else logs.push(`${target.name} evades Water Prison.`);
      return true;
    case 'maintain-water-prison': {
      const channel=active(actor,'water-prison-channel');
      actor.conditions={...actor.conditions,'water-prison-channel':{...channel,paidAt:Number(actor.conditionTurn||0)}};
      logs.push(`${actor.name} maintains Water Prison.`);
      return true;
    }
    case 'release-water-prison':
      Object.assign(actor,removeCondition(actor,'water-prison-channel'));
      logs.push(`${actor.name} releases Water Prison.`);
      return true;
    case 'escape-water-prison': {
      const cage=active(actor,'water-prison');
      if (roll()*100 < escapeChance(actor)) {
        Object.assign(actor,removeCondition(actor,'water-prison'));
        logs.push(`${actor.name} breaks out of Water Prison.`);
      } else {
        actor.conditions={...actor.conditions,'water-prison':{...cage,attempts:cage.attempts+1}};
        logs.push(`${actor.name} strains the Water Prison but remains trapped.`);
      }
      return true;
    }
    default:return false;
  }
}

export function reconcileWaterPrisons(state) {
  if (!state?.combatants?.some(actor => active(actor,'water-prison') || active(actor,'water-prison-channel'))) return state;
  const valid = new Set();
  for (const victim of state.combatants) {
    const cage=active(victim,'water-prison');
    if (!cage || victim.hp<=0 || victim.incapacitated || formationBandOf(victim)!==cage.targetBand) continue;
    const caster=state.combatants.find(actor=>actor.id===cage.casterId),channel=active(caster,'water-prison-channel');
    if (caster?.hp>0 && !caster.incapacitated && !active(caster,'sleep') && !active(caster,'freeze') &&
        formationBandOf(caster)===cage.casterBand && channel?.targetId===victim.id && channel.link===cage.link &&
        channel.heldFromHp-caster.hp<Math.max(1,Math.ceil(caster.maxHp*.1))) {
      valid.add(victim.id);valid.add(caster.id);
    }
  }
  const broken=state.combatants.filter(actor=>!valid.has(actor.id)&&(active(actor,'water-prison')||active(actor,'water-prison-channel')));
  if (!broken.length) return state;
  const ids=new Set(broken.map(actor=>actor.id));
  return {...state,combatants:state.combatants.map(actor=>ids.has(actor.id)?removeCondition(removeCondition(actor,'water-prison'),'water-prison-channel'):actor),
    log:[...(state.log||[]),...broken.filter(actor=>active(actor,'water-prison')).map(actor=>`Water Prison around ${actor.name} ends.`)].slice(-18)};
}

export function breakWaterPrison(state, casterId) {
  const members=state.combatants.map(actor=>actor.id===casterId?removeCondition(actor,'water-prison-channel'):actor);
  return reconcileWaterPrisons({...state,combatants:members});
}

export function settleWaterPrisonTurn(before, after, actorId) {
  const prior=active(before.combatants.find(actor=>actor.id===actorId),'water-prison-channel');
  const current=after.combatants.find(actor=>actor.id===actorId),channel=active(current,'water-prison-channel');
  if (prior&&channel?.link===prior.link&&channel.paidAt!==Number(current.conditionTurn||0)) return breakWaterPrison(after,actorId);
  return after;
}
