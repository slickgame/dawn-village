export function combinationTurnWindow(entries, primerId, partnerId, start = 0) {
  const findTurn = id => entries.findIndex((entry, index) => index >= start && entry.type === 'actor' && entry.actor.id === id);
  const expiryTurn = findTurn(primerId);
  const partnerTurn = findTurn(partnerId);
  return {
    expiryTurn,
    partnerTurn: expiryTurn >= 0 && partnerTurn > expiryTurn ? -1 : partnerTurn,
  };
}

export function markCombinationTurns(entries, reservations) {
  const notes = new Map();
  for (const { primerId, partnerId, label } of reservations) {
    const { expiryTurn, partnerTurn } = combinationTurnWindow(entries, primerId, partnerId);
    if (expiryTurn >= 0) notes.set(expiryTurn, {
      comboRole: `${label} primed · expires here`, comboCue: `${label} expires`,
    });
    if (partnerTurn >= 0) notes.set(partnerTurn, { comboRole: `Complete ${label}` });
  }
  return entries.map((entry, index) => notes.has(index) ? { ...entry, ...notes.get(index) } : entry);
}
