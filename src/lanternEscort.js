import { itemById } from './fieldInventory.js';

export const LANTERN_RUN_BATTLEFIELD_ID = 'lantern-run';
export const LANTERN_COURIER_ID = 'lantern-run-courier';
export const LANTERN_EXIT_ID = 'lantern-run-exit';
export const LANTERN_EXTRACTED = 'courier-extracted';

const distance = (a, b) => a && b ? Math.abs(a.row - b.row) + Math.abs(a.col - b.col) : Infinity;
const tileKey = point => `${point.row},${point.col}`;
const onBoard = (grid, point) => Number.isInteger(point?.row) && Number.isInteger(point?.col)
  && point.row >= 0 && point.row < grid.rows && point.col >= 0 && point.col < grid.cols;
const eligibleCarrier = actor => actor?.side === 'ally' && actor.hp > 0 && !actor.noIndependentTurn
  && !['summon', 'puppet'].includes(actor.kind);
const pilotVersion = 1;
const isSquadMember = actor => actor.side === 'ally' && ['genin', 'jonin'].includes(actor.kind);
const isHostile = actor => actor.side === 'enemy' && actor.missionEnemy === true
  && !actor.noIndependentTurn && !['summon', 'puppet'].includes(actor.kind);
const isDead = actor => !!actor && (actor.dead === true || actor.deceased === true
  || actor.status === 'dead' || actor.lifeState === 'dead');
const trackedIds = (battle, predicate) => [...new Set((battle.combatants || []).filter(predicate).map(actor => actor.id))];
const reportUnknown = () => ({ squadSurvived: null, noConsumablesUsed: null, allEnemiesDefeated: null, courierUnharmed: null });
const pilotFor = battle => {
  const grid = battle?.chartedBattlefield;
  return grid?.id === LANTERN_RUN_BATTLEFIELD_ID && grid.lanternObjectivePilot?.version === pilotVersion
    ? grid.lanternObjectivePilot : null;
};

function writePilot(battle, pilot) {
  return { ...battle, chartedBattlefield: { ...battle.chartedBattlefield, lanternObjectivePilot: pilot } };
}

export function initializeLanternEscort(battle, spec) {
  const grid = battle?.chartedBattlefield;
  if (grid?.id !== LANTERN_RUN_BATTLEFIELD_ID || !spec
    || !onBoard(grid, spec.courierAt) || !onBoard(grid, spec.exitAt) || distance(spec.courierAt, spec.exitAt) === 0) return battle;
  const escort = { courierAt: { ...spec.courierAt }, exitAt: { ...spec.exitAt },
    status: 'waiting', carrierId: null, extractedBy: null };
  const next = { ...battle, chartedBattlefield: { ...grid, lanternEscort: escort } };
  if (!spec.objectiveRewards) return next;
  return writePilot(next, { version: pilotVersion, squadIds: trackedIds(battle, isSquadMember),
    hostileIds: trackedIds(battle, isHostile), fatalities: [], consumables: {}, courierDamage: 0, carrierHp: null });
}

/** Read combat state, never apply speculative movement to the field checkpoint. */
export function getLanternEscort(battle) {
  const grid = battle?.chartedBattlefield;
  const escort = grid?.id === LANTERN_RUN_BATTLEFIELD_ID ? grid.lanternEscort : null;
  if (!escort || escort.status !== 'carried') return escort || null;
  const carrier = battle.combatants.find(actor => actor.id === escort.carrierId);
  const at = grid.positions[escort.carrierId];
  if (eligibleCarrier(carrier) && onBoard(grid, at)) return { ...escort, courierAt: at };
  return { ...escort, status: 'dropped', carrierId: null, courierAt: onBoard(grid, at) ? at : escort.courierAt };
}

// A committed transition that causes actual HP damage to the current carrier
// also deals one point of collateral courier damage. It only affects the bonus.
// Record the post-transition HP so repeated normalizations cannot charge twice.
export function reconcileLanternEscort(battle, damageTick = null) {
  if (battle?.chartedMovePreview) return battle;
  const pilot = pilotFor(battle);
  const stored = battle?.chartedBattlefield?.lanternEscort;
  if (pilot) {
    const fatalities = [...new Set([...pilot.fatalities, ...pilot.squadIds.filter(id =>
      isDead(battle.combatants.find(actor => actor.id === id)))])];
    const carrier = stored?.status === 'carried' && battle.combatants.find(actor => actor.id === stored.carrierId);
    const carrierHp = carrier && Number.isFinite(carrier.hp) ? carrier.hp : null;
    const gotHurt = carrierHp !== null && ((pilot.carrierHp !== null && carrierHp < pilot.carrierHp)
      || (damageTick?.actorId === carrier.id && Number(damageTick.hpDamage) > 0));
    if (gotHurt || carrierHp !== pilot.carrierHp || fatalities.length !== pilot.fatalities.length) {
      battle = writePilot(battle, { ...pilot, fatalities, carrierHp, courierDamage: pilot.courierDamage + Number(gotHurt) });
      if (gotHurt) battle = { ...battle, log: [...(battle.log || []),
        `The courier takes 1 collateral damage while ${carrier.name} carries them. The no-damage bonus is lost.`].slice(-18) };
    }
  }
  if (!stored || stored.status !== 'carried') return battle;
  const escort = getLanternEscort(battle);
  if (!escort || (escort.status === stored.status && distance(escort.courierAt, stored.courierAt) === 0)) return battle;
  const carrier = escort.status === 'dropped' && battle.combatants.find(actor => actor.id === stored.carrierId);
  return { ...battle, chartedBattlefield: { ...battle.chartedBattlefield, lanternEscort: escort },
    ...(carrier ? {log:[...(battle.log || []), `${carrier.name} drops the courier. Another shinobi can recover them.`].slice(-18)} : {}) };
}

const ammoItems = new Set(['arsenal-packet', 'packed-senbon']);
function combatSupplyTotal(state, id) {
  return Number(state.inventory?.[id] || 0) + Object.values(state.storageAccess?.containers || {})
    .reduce((total, box) => total + Number(box.items?.[id] || 0), 0);
}

// Compare ownership at each committed action, not net stock at extraction.
// Ready↔sealed transfers are neutral and equipment ammunition lives on actors.
export function recordLanternSupplyCommit(before, after, actorId = before?.order?.[before?.turnIndex]) {
  const pilot = pilotFor(after);
  if (!pilot || !pilotFor(before) || before.chartedMovePreview || after.chartedMovePreview
      || before.combatants.find(actor => actor.id === actorId)?.side !== 'ally'
      || (before.inventory === after.inventory && before.storageAccess === after.storageAccess)) return after;
  const ids = new Set(Object.keys(before.inventory || {}));
  for (const box of Object.values(before.storageAccess?.containers || {})) {
    for (const id of Object.keys(box.items || {})) ids.add(id);
  }
  let consumables = pilot.consumables;
  for (const id of ids) {
    if (!itemById(id) || ammoItems.has(id)) continue;
    const spent = combatSupplyTotal(before, id) - combatSupplyTotal(after, id);
    if (Number.isSafeInteger(spent) && spent > 0) consumables = { ...consumables, [id]: Number(consumables[id] || 0) + spent };
  }
  return consumables === pilot.consumables ? after : writePilot(after, { ...pilot, consumables });
}

export function lanternObjectiveEvidence(battle) {
  const pilot = pilotFor(battle);
  if (!pilot || battle.chartedMovePreview) return reportUnknown();
  const current = new Map((battle.combatants || []).map(actor => [actor.id, actor]));
  const squad = pilot.squadIds.map(id => current.get(id));
  const hostiles = pilot.hostileIds.map(id => current.get(id));
  return {
    squadSurvived: pilot.fatalities.length || squad.some(isDead) ? false : squad.length && squad.every(isSquadMemberAtEnd) ? true : null,
    noConsumablesUsed: Object.keys(pilot.consumables).length === 0,
    allEnemiesDefeated: hostiles.some(actor => actor?.hp > 0 && !isDead(actor)) ? false
      : hostiles.length && hostiles.every(actor => actor && (isDead(actor) || Number.isFinite(actor.hp) && actor.hp <= 0)) ? true : null,
    courierUnharmed: pilot.courierDamage === 0
  };
}

const isSquadMemberAtEnd = actor => !!actor && isSquadMember(actor);

export function lanternCourierProtectionHint(battle) {
  const pilot = pilotFor(battle);
  if (!pilot) return null;
  if (pilot.courierDamage > 0) return 'Courier injured · Gold bonus lost.';
  return getLanternEscort(battle)?.status === 'carried' ? 'Protect the carrier. HP loss harms the courier.' : null;
}

export function lanternEscortObjects(battle) {
  const escort = getLanternEscort(battle);
  if (!escort) return {};
  const result = {
    [tileKey(escort.exitAt)]: { kind: 'escort-exit', id: LANTERN_EXIT_ID, label: 'Lantern exit',
      actionLabel: escort.status === 'extracted' ? null : 'Extract courier', blocks: false }
  };
  if (escort.courierAt && (escort.status === 'waiting' || escort.status === 'dropped'))
    result[tileKey(escort.courierAt)] = { kind: 'escort-courier', id: LANTERN_COURIER_ID,
      label: escort.status === 'waiting' ? 'Stranded courier' : 'Dropped courier',
      actionLabel: escort.status === 'waiting' ? 'Secure courier' : 'Recover courier',
      blocks: true, dropped: escort.status === 'dropped' };
  return result;
}

export function lanternEscortObjectives(battle) {
  const escort = getLanternEscort(battle);
  if (!escort) return [];
  const secured = escort.status === 'carried' || escort.status === 'extracted';
  return [
    { id: LANTERN_COURIER_ID, done: secured,
      label: secured ? 'Courier secured' : escort.status === 'dropped' ? 'Recover the courier' : 'Reach the courier' },
    { id: LANTERN_EXIT_ID, done: escort.status === 'extracted',
      label: escort.status === 'extracted' ? 'Courier extracted' : 'Escort them to the lantern exit' }
  ];
}

export function lanternEscortInteractionReason(battle, actor, point, object) {
  const escort = getLanternEscort(battle);
  if (!escort || escort.status === 'extracted') return 'The courier has already been extracted.';
  if (!eligibleCarrier(actor)) return 'Choose a squad shinobi to escort the courier.';
  const from = battle.chartedBattlefield.positions[actor.id];
  if (object.id === LANTERN_EXIT_ID) {
    if (escort.carrierId !== actor.id) return escort.status === 'carried'
      ? 'Only the courier’s carrier can extract.' : 'Secure the courier before extracting.';
    return distance(from, point) === 0 ? null : 'Stand on the lantern exit to extract.';
  }
  const gap = distance(from, point);
  if (gap !== 1 && !(gap === 0 && object.dropped)) return 'Stand on an adjacent tile.';
  return null;
}

export function commitLanternEscortInteraction(battle, actor, point, object) {
  battle = reconcileLanternEscort(battle);
  const escort = getLanternEscort(battle);
  const grid = battle.chartedBattlefield;
  const extracting = object.id === LANTERN_EXIT_ID;
  const message = extracting ? `${actor.name} extracts the courier at the lantern exit.`
    : `${actor.name} ${object.dropped ? 'recovers' : 'secures'} the courier.`;
  const lanternEscort = extracting ? { ...escort, status: 'extracted', extractedBy: actor.id, carrierId: null }
    : { ...escort, courierAt: { ...grid.positions[actor.id] }, status: 'carried', carrierId: actor.id };
  const receipt = { objectId: LANTERN_COURIER_ID, kind: 'courier-extraction', label: 'Courier extracted',
    actorId: actor.id, tile: tileKey(point), discovery: 'witness', message };
  const next = { ...battle, ...(extracting ? { winner: 'ally', outcomeReason: LANTERN_EXTRACTED } : {}),
    chartedBattlefield: { ...grid, lanternEscort, ...(extracting ? {fieldReceipts:[...(grid.fieldReceipts || []), receipt]} : {}) },
    log: [...(battle.log || []), ...(!extracting && pilotFor(battle) ? ['Protect the carrier. Any HP damage they take also harms the courier.'] : []), message].slice(-18) };
  return reconcileLanternEscort(next);
}

/** Active escort outcomes supersede defeat-all, but never grant a win for an unwitnessed recovery. */
export function lanternEscortWinner(battle, combatants = battle?.combatants) {
  const escort = battle?.chartedBattlefield?.id === LANTERN_RUN_BATTLEFIELD_ID && battle.chartedBattlefield.lanternEscort;
  if (!escort) return undefined;
  if (escort.status === 'extracted') return 'ally';
  return (combatants || []).some(eligibleCarrier) ? null : 'enemy';
}
