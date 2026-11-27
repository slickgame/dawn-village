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

export function initializeLanternEscort(battle, spec) {
  const grid = battle?.chartedBattlefield;
  if (grid?.id !== LANTERN_RUN_BATTLEFIELD_ID || !spec
    || !onBoard(grid, spec.courierAt) || !onBoard(grid, spec.exitAt) || distance(spec.courierAt, spec.exitAt) === 0) return battle;
  return { ...battle, chartedBattlefield: { ...grid, lanternEscort: {
    courierAt: { ...spec.courierAt }, exitAt: { ...spec.exitAt },
    status: 'waiting', carrierId: null, extractedBy: null
  } } };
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

export function reconcileLanternEscort(battle) {
  const stored = battle?.chartedBattlefield?.lanternEscort;
  if (!stored || stored.status !== 'carried' || battle.chartedMovePreview) return battle;
  const escort = getLanternEscort(battle);
  if (!escort || (escort.status === stored.status && distance(escort.courierAt, stored.courierAt) === 0)) return battle;
  const carrier = escort.status === 'dropped' && battle.combatants.find(actor => actor.id === stored.carrierId);
  return { ...battle, chartedBattlefield: { ...battle.chartedBattlefield, lanternEscort: escort },
    ...(carrier ? {log:[...(battle.log || []), `${carrier.name} drops the courier. Another shinobi can recover them.`].slice(-18)} : {}) };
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
      label: secured ? 'Courier secured' : escort.status === 'dropped' ? 'Recover the courier' : 'Reach the courier at D7' },
    { id: LANTERN_EXIT_ID, done: escort.status === 'extracted',
      label: escort.status === 'extracted' ? 'Courier extracted' : 'Escort to lantern exit B11' }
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
  const escort = getLanternEscort(battle);
  const grid = battle.chartedBattlefield;
  const extracting = object.id === LANTERN_EXIT_ID;
  const message = extracting ? `${actor.name} extracts the courier at the lantern exit.`
    : `${actor.name} ${object.dropped ? 'recovers' : 'secures'} the courier.`;
  const lanternEscort = extracting ? { ...escort, status: 'extracted', extractedBy: actor.id, carrierId: null }
    : { ...escort, courierAt: { ...grid.positions[actor.id] }, status: 'carried', carrierId: actor.id };
  const receipt = { objectId: LANTERN_COURIER_ID, kind: 'courier-extraction', label: 'Courier extracted',
    actorId: actor.id, tile: tileKey(point), discovery: 'witness', message };
  return { ...battle, ...(extracting ? { winner: 'ally', outcomeReason: LANTERN_EXTRACTED } : {}),
    chartedBattlefield: { ...grid, lanternEscort, ...(extracting ? {fieldReceipts:[...(grid.fieldReceipts || []), receipt]} : {}) },
    log: [...(battle.log || []), message].slice(-18) };
}

/** Active escort outcomes supersede defeat-all, but never grant a win for an unwitnessed recovery. */
export function lanternEscortWinner(battle, combatants = battle?.combatants) {
  const escort = battle?.chartedBattlefield?.id === LANTERN_RUN_BATTLEFIELD_ID && battle.chartedBattlefield.lanternEscort;
  if (!escort) return undefined;
  if (escort.status === 'extracted') return 'ally';
  return (combatants || []).some(eligibleCarrier) ? null : 'enemy';
}
