// Reverse presentation only. The combat engine and its forecast remain chronological.
export function mapFirstTimeline(entries, { actor, resolving = false, ended = false, beat } = {}) {
  if (ended) return { now: { kind: 'complete', badge: 'Complete', title: 'Battle ended' }, upcoming: [] };

  const active = !resolving && actor ? entries.find(entry => entry.type === 'actor' && entry.actor.id === actor.id) : null;
  const now = resolving
    ? { kind: 'resolving', badge: 'Resolving', title: actor?.name || 'Resolving turn', actor,
        detail: beat?.beginsCast ? 'Preparing ' + beat.action : beat?.action || '' }
    : { kind: 'now', badge: 'Now', title: actor?.name || 'Waiting for turn', actor,
        detail: active?.casting ? 'Casting ' + active.label : '', entry: active };

  const upcoming = entries.filter(entry => entry !== active).map((entry, index) => {
    const position = index === 0 ? 'Next' : String(index + 1);
    if (entry.type === 'cast') return {
      kind: entry.proposed ? 'projected' : 'pending',
      badge: entry.proposed ? 'Projected cast' : 'Cast pending',
      position, title: entry.label, detail: entry.actor.name, actor: entry.actor, entry
    };
    return {
      kind: entry.casting ? 'preparing' : 'turn', badge: position,
      position, title: entry.actor.name, detail: entry.casting ? 'Casting ' + entry.label : '',
      actor: entry.actor, entry
    };
  });
  return { now, upcoming };
}
