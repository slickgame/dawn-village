import { completeManualTurn, getCurrentActor } from './combat.js';
import { chartedDistance, chartedOnBoard, chartedPosition, chartedSurveyedTiles, chartedTileKey, isChartedBattlefield } from './chartedBattlefield.js';
import { carriedCount, carrierLimit, reconcileCarriedSupplies } from './carriedSupplies.js';
import { settleSealedInventory } from './sealedInventory.js';
import { needsLockCheck } from './combatConditions.js';
import { waterPrisonActionBlocked } from './waterCombat.js';
import { commitLanternEscortInteraction, lanternEscortInteractionReason, lanternEscortObjects } from './lanternEscort.js';

const types = {
  gold: ['Gold purse', 'Pick up gold'],
  key: ['Key', 'Take key'],
  chest: ['Treasure chest', 'Open chest'],
  'mission-item': ['Mission dispatch', 'Recover item'],
  civilian: ['Civilian', 'Evacuate civilian'],
  'tool-pouch': ['Ninja tool pouch', 'Take tool pouch'],
  'first-aid': ['First aid kit', 'Take first aid kit']
};
const tiers = ['Bronze', 'Silver', 'Gold'];
const quantity = (amount, fallback) => Number.isSafeInteger(amount) && amount > 0 ? amount : fallback;

export function prepareChartedObjects(authored = {}) {
  const objects = {};
  const ids = new Set();
  for (const [tile, spec] of Object.entries(authored || {})) {
    if (!/^\d+,\d+$/.test(tile) || !spec || !Object.hasOwn(types, spec.kind)) continue;
    const kind = spec.kind;
    const id = spec.id || kind + '@' + tile;
    if (ids.has(id)) continue;
    ids.add(id);
    const tier = tiers.includes(spec.tier) ? spec.tier : kind === 'key' ? 'Bronze' : null;
    const discovery = (kind === 'mission-item' || kind === 'civilian') &&
      ['route', 'crossing', 'recipient', 'witness'].includes(spec.discovery) ? spec.discovery : null;
    const label = spec.label || (kind === 'key' ? tier + ' key' : types[kind][0]);
    objects[tile] = {id, kind, label, tier, ...(discovery ? {discovery} : {}), blocks: kind === 'chest' || kind === 'civilian',
      amount: quantity(spec.amount, kind === 'gold' ? 20 : kind === 'chest' ? 45 : kind === 'tool-pouch' ? 3 : 1)};
  }
  return objects;
}

function description(object) {
  const {kind,amount,tier,opened} = object;
  switch (kind) {
    case 'gold': return amount + ' ryō. Stand here to collect it.';
    case 'key': return 'Opens one ' + tier + ' chest. Stand here to take it.';
    case 'chest': return opened ? 'Empty. The contents have been collected.' :
      (tier ? 'Requires one ' + tier + ' key.' : 'Unlocked.') + ' Open from an adjacent tile.';
    case 'mission-item': return 'Stand here to recover this item for the mission report.';
    case 'civilian': return 'Move alongside to evacuate this civilian to safety.';
    case 'escort-courier': return object.dropped
      ? 'An ally can recover the courier from alongside. Recovering spends one action.'
      : 'Move alongside and spend one action to secure the courier. Escort them to the lantern exit.';
    case 'escort-exit': return 'Bring the courier here and choose Extract courier. This ends the encounter, even if enemies remain.';
    case 'tool-pouch': return amount + ' kunai for the acting ninja. Stand here to collect them.';
    case 'first-aid': return amount + ' first aid kit' + (amount === 1 ? '' : 's') + ' for the Items menu. Stand here to collect.';
  }
}

export function chartedObjectAt(battle, point, side = 'ally', surveyed = null) {
  if (!isChartedBattlefield(battle) || !chartedOnBoard(battle, point)) return null;
  const key = chartedTileKey(point);
  const object = lanternEscortObjects(battle)[key] ?? battle.chartedBattlefield.objects?.[key];
  if (!object || !(surveyed || chartedSurveyedTiles(battle, side)).has(key)) return null;
  return { ...object, description: description(object),
    actionLabel: Object.hasOwn(object, 'actionLabel') ? object.actionLabel : object.opened ? null : types[object.kind][1] };
}

export function chartedFieldLoot(battle) {
  const grid = battle?.chartedBattlefield;
  const keys = { ...grid?.openingKeys };
  const receipts = grid?.fieldReceipts || [];
  let ryo = 0;
  for (const entry of receipts) {
    ryo += entry.ryo || 0;
    if (entry.tier) keys[entry.tier] = (keys[entry.tier] || 0) + entry.keyDelta;
  }
  return { ryo, keys, receipts };
}

export function fieldObjectiveProgress(grid, definitions = []) {
  const remaining = Object.values(grid?.objects || {});
  const receipts = grid?.fieldReceipts || [];
  return definitions.flatMap(({ id, kind, pending, complete }) => {
    const done = receipts.some(entry => entry.objectId === id && entry.kind === kind);
    if (!done && !remaining.some(object => object.id === id && object.kind === kind)) return [];
    return [{ id, done, label: done ? complete : pending }];
  });
}

export function readyChartedPack(battle, actorId) {
  if (!battle.carriedPacks) return null;
  const settled = settleSealedInventory(battle);
  const field = reconcileCarriedSupplies({ ...settled, storageAccessVersion: battle.storageAccess?.version });
  return field.carriedPacks[actorId] || {};
}

export function chartedObjectInteraction(battle, actorId, point) {
  const object = chartedObjectAt(battle, point);
  const unavailable = reason => ({ok:false, reason, object});
  if (!object || object.opened) return unavailable('Nothing here to collect.');
  const actor = getCurrentActor(battle);
  if (!actor || actor.id !== actorId || actor.side !== 'ally' || actor.hp <= 0 || actor.casting || actor.actionLocked || battle.winner)
    return unavailable('Choose during this ninja’s turn.');
  if (object.kind === 'escort-courier' || object.kind === 'escort-exit') {
    if (needsLockCheck(actor) || waterPrisonActionBlocked(actor)) return unavailable('This shinobi cannot act right now.');
    const reason = lanternEscortInteractionReason(battle, actor, point, object);
    return reason ? unavailable(reason) : {ok:true, reason:null, object};
  }
  const distance = chartedDistance(chartedPosition(battle, actorId), point);
  if (distance !== (object.blocks ? 1 : 0))
    return unavailable(object.blocks ? 'Stand on an adjacent tile.' : 'Stand on this tile.');
  if (object.kind === 'chest' && object.tier && !(chartedFieldLoot(battle).keys[object.tier] > 0))
    return unavailable('Requires a ' + object.tier + ' key.');
  if (object.kind === 'first-aid') {
    const pack = readyChartedPack(battle, actorId);
    if (pack && carriedCount(pack) + object.amount > carrierLimit(actorId))
      return unavailable('This ninja needs more free supply slots.');
  }
  return {ok:true, reason:null, object};
}

export function interactChartedObject(battle, actorId, point, expectedObjectId) {
  const plan = chartedObjectInteraction(battle, actorId, point);
  const object = plan.object;
  if (!plan.ok || battle.chartedMovePreview || object.id !== expectedObjectId)
    return {ok:false, state:battle, reason:plan.reason || 'Confirm the move and check the object again.'};
  const actor = getCurrentActor(battle);
  if (object.kind === 'escort-courier' || object.kind === 'escort-exit') {
    const next = commitLanternEscortInteraction(battle, actor, point, object);
    const message = next.log.at(-1);
    return {ok:true, state:object.kind === 'escort-courier'
      ? completeManualTurn(battle, {...next, turnIndex: battle.turnIndex + 1})
      : next, message, turnSpent:object.kind === 'escort-courier'};
  }
  const grid = battle.chartedBattlefield;
  const tile = chartedTileKey(point);
  const objects = { ...grid.objects };
  const receipt = {objectId:object.id, kind:object.kind, label:object.label, actorId, tile,
    ...(object.discovery ? { discovery:object.discovery } : {})};
  let state = battle;
  switch (object.kind) {
    case 'gold':
    case 'chest':
      receipt.ryo = object.amount;
      if (object.kind === 'chest' && object.tier) Object.assign(receipt, { tier:object.tier, keyDelta:-1 });
      receipt.message = actor.name + (object.kind === 'gold' ? ' collects ' : ' opens the chest and collects ') + object.amount + ' ryō.';
      break;
    case 'key':
      Object.assign(receipt, { tier:object.tier, keyDelta:1, message:actor.name + ' takes a ' + object.tier + ' key.' });
      break;
    case 'mission-item': receipt.message = actor.name + ' recovers ' + object.label + '.'; break;
    case 'civilian': receipt.message = actor.name + ' evacuates ' + object.label + ' to safety.'; break;
    case 'tool-pouch':
      state = {...state, combatants:state.combatants.map(unit => unit.id !== actorId ? unit :
        {...unit, supplies:{...unit.supplies, Kunai:(unit.supplies?.Kunai || 0) + object.amount}})};
      receipt.message = actor.name + ' collects ' + object.amount + ' kunai.';
      break;
    case 'first-aid': {
      const id = 'first-aid-kit', count = object.amount;
      const pack = readyChartedPack(state, actorId);
      state = {...state, inventory:{...state.inventory, [id]:(state.inventory?.[id] || 0) + count}};
      if (pack) state.carriedPacks = {...state.carriedPacks, [actorId]:{...pack, [id]:(pack[id] || 0) + count}};
      if (state.storageAccess) state.storageAccess = {...state.storageAccess, initialReady:{...state.storageAccess.initialReady,
        [id]:(state.storageAccess.initialReady?.[id] || 0) + count}};
      receipt.message = actor.name + ' collects ' + count + ' first aid kit' + (count === 1 ? '' : 's') + '.';
      break;
    }
  }
  if (object.kind === 'chest') objects[tile] = {...object, opened:true, blocks:false};
  else delete objects[tile];
  const next = {...state, chartedBattlefield:{...grid, objects, fieldReceipts:[...(grid.fieldReceipts || []),receipt]},
    log:[...(state.log || []),receipt.message].slice(-18)};
  return {ok:true, state:next, message:receipt.message};
}
