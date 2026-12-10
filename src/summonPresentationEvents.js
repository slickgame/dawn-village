// Bounded, serializable presentation receipts. No rolls or combat mutations.
export function recordSummonPresentation(state) {
  const record = state.lastSummonControl;
  if (!record) return state;
  const serial = Number(state.summonPresentationSerial || 0) + 1;
  const targetId = record.resolvedTargetId || record.movement?.actorId || record.actorId;
  const target = state.combatants.find(a => a.id === targetId);
  const actor = state.combatants.find(a => a.id === record.actorId);
  const label = actor?.actions?.find(a => a.id === record.actionId)?.label;
  const logMarker = [...(state.log || [])].reverse().find(line => label && (line.startsWith(`${actor.name} uses ${label}`) || line.startsWith(`${actor.name}: ${label}`))) || null;
  const affectedIds = new Set([record.actorId, targetId, record.intendedTargetId]);
  const updates = state.combatants.filter(a => affectedIds.has(a.id)).map(a => ({ id: a.id, chakra: a.chakra, formationBand: a.formationBand, conditions: structuredClone(a.conditions || {}), cloneDecoy: structuredClone(a.cloneDecoy || null) }));
  const receipt = { updates, ...structuredClone(record), serial, targetId, logMarker,
    bind: structuredClone(target?.conditions?.bind || null) };
  return { ...state, summonPresentationSerial: serial,
    summonPresentationEvents: [...(state.summonPresentationEvents || []), receipt].slice(-12) };
}

export function summonControlBeats(before, after) {
  return (after.summonPresentationEvents || []).filter(e => e.serial > Number(before?.summonPresentationSerial || 0)).map(e => {
    const actor = after.combatants.find(a => a.id === e.actorId);
    const action = actor?.actions?.find(a => a.id === e.actionId)?.label || e.actionId;
    const outcome = e.cloneDiverted ? 'CLONE DIVERSION' : e.deliverySucceeded === false ? 'DELIVERY BLOCKED'
      : e.applicationSucceeded === false ? 'RESISTED'
      : e.movement ? `${e.movement.from} → ${e.movement.to}`
      : e.delayPoints > 0 ? `DELAY ${e.delayPoints} · NO SHIFT`
      : e.retainsStrongerBind ? 'STRONGER BIND RETAINED'
      : e.bind ? 'BOUND · MOVEMENT ONLY' : 'NO FORMATION SHIFT';
    return { type: 'control', actorId: e.actorId, targetId: e.targetId, action,
      kind: 'melee', actorPose: 'idle', controlOutcome: outcome,
      updates: e.updates || [], movement: e.movement || null, bind: e.bind, receiptSerial: e.serial, logMarker: e.logMarker };
  });
}
