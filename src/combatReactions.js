// Enrich presentation from resolved narration. No combat rules or RNG live here.
export function addCombatReactions(beats, before, after, lines) {
  const actors = after.combatants || [];
  const find = name => {
    const matches = actors.filter(actor => actor.name === name);
    return matches.length === 1 ? matches[0].id : null;
  };
  const defenses = new Map();
  const learnDefense = line => {
    let m;
    if ((m = line.match(/^(.+?) prepares a Substitution response\.$/))) defenses.set(find(m[1]), { kind: 'smoke', label: 'SUBSTITUTION' });
    else if ((m = line.match(/^(.+?) uses (.+?)(?: and braces|, making the next clean hit)/))) defenses.set(find(m[1]), { kind: 'guard', label: 'GUARDED' });
    else if ((m = line.match(/^(.+?) moves to protect (.+?)(?:\.|;)/))) defenses.set(find(m[2]), { kind: 'guard', label: 'COVERED', protectorId: find(m[1]) });
    else if ((m = line.match(/^(.+?) disappears into cover;/))) defenses.set(find(m[1]), { kind: 'smoke', label: 'SMOKE COVER' });
    else if ((m = line.match(/^(.+?)'s defense absorbs part of the attack\.$/))) defenses.delete(find(m[1]));
  };
  for (const line of before.log || []) learnDefense(line);
  for (const actor of before.combatants || []) {
    if (!actor.guarding) defenses.delete(actor.id);
    else if (actor.relationshipCover) defenses.set(actor.id, { kind: 'guard', label: 'COVERED', protectorId: actor.relationshipCover.sourceId });
  }
  const instincts = new Set();
  const lastHit = new Map();
  let latestAction = null;
  for (const [logIndex, line] of lines.entries()) {
    let m;
    let beat = beats.find(candidate => candidate.logIndex === logIndex);
    if ((m = line.match(/^(.+?) acts on instinct instead of following the original command\.$/))) instincts.add(find(m[1]));
    if ((m = line.match(/^(.+?) moves to protect (.+?)(?:\.|;)/))) {
      const actorId = find(m[1]), targetId = find(m[2]);
      if (actorId && targetId) { beat = { type: 'protect', actorId, targetId, action: 'Protect', kind: 'guard', logIndex }; beats.push(beat); }
    }
    if (beat) {
      latestAction = beat;
      if (instincts.delete(beat.actorId)) beat.instinct = true;
      if (beat.damage != null) lastHit.set(beat.targetId, beat);
      // A miss must never inherit defense or interruption from an earlier hit.
      else if (beat.targetId) lastHit.delete(beat.targetId);
    }
    if ((m = line.match(/^The (.+?) nature matchup amplifies the hit\.$/)) && latestAction?.type === 'attack') {
      latestAction.elementRelation = 'advantage';
    }
    if ((m = line.match(/^(.+?)'s nature resists part of the (.+?) technique\.$/)) && latestAction?.type === 'attack' && latestAction.targetId === find(m[1])) {
      latestAction.elementRelation = 'resisted';
    }
    if ((m = line.match(/^(.+?)'s (.+?) finishes casting\.$/))) {
      const completed = [...beats].reverse().find(candidate => candidate.actorId === find(m[1]) && candidate.action === m[2] && !candidate.beginsCast);
      if (completed) completed.endsCast = true;
    }
    if ((m = line.match(/^(.+?)'s Substitution cancels \d+ damage and the hit's effects\.$/))) {
      const hit = lastHit.get(find(m[1]));
      if (hit) hit.defense = { kind: 'smoke', label: 'SUBSTITUTION' };
    }
    if ((m = line.match(/^(.+?)'s (?:defense absorbs part of the attack|prepared defense is spent on the hit)\.$/))) {
      const targetId = find(m[1]), hit = lastHit.get(targetId);
      if (hit) hit.defense = { ...(defenses.get(targetId) || { kind: 'guard', label: 'GUARDED' }) };
    }
    if ((m = line.match(/^TRUSTED COVER — (.+?)'s coordination with (.+?) softens another (\d+) damage\.$/))) {
      const hit = lastHit.get(find(m[2]));
      if (hit) { hit.coverRefund = +m[3]; hit.defense = { kind: 'guard', label: 'TRUSTED COVER', protectorId: find(m[1]) }; }
    }
    if ((m = line.match(/^(.+?)'s (.+?) is interrupted!/))) {
      const actorId = find(m[1]), hit = lastHit.get(actorId);
      if (hit) hit.interrupted = m[2];
      else if (actorId) beats.push({ type: 'interrupt', actorId, targetId: actorId, action: m[2], kind: 'chakra', interrupted: m[2], logIndex });
    } else if ((m = line.match(/^(.+?) (?:uses|completes the hand signs for|completes the signs for) (.+?), but (?:the technique breaks down|the committed target is no longer valid)/))) {
      const actorId = find(m[1]);
      if (actorId) beats.push({ type: 'interrupt', actorId, targetId: actorId, action: m[2], kind: 'chakra', failed: true, instinct: instincts.delete(actorId), logIndex });
    }
    learnDefense(line);
  }
  const oldEvents = new Set((before.relationshipEvents || []).map(event => event.id));
  for (const event of after.relationshipEvents || []) {
    if (oldEvents.has(event.id) || event.type !== 'protective-instinct') continue;
    if (!actors.some(a => a.id === event.fromId) || !actors.some(a => a.id === event.towardId)) continue;
    beats.push({ type: 'protective', actorId: event.fromId, targetId: event.towardId, action: 'Protective Instinct', kind: 'guard', logIndex: lines.length });
  }
  beats.sort((a, b) => a.logIndex - b.logIndex);
  const hp = new Map((before.combatants || []).map(a => [a.id, a.hp]));
  for (const beat of beats) {
    const health = hp.get(beat.targetId);
    if (beat.damage != null && health != null) {
      // Cover refunds already belong to this hit, including a hit that crossed zero.
      if (beat.coverRefund) beat.damage = Math.max(0, Math.min(health, beat.damage) - beat.coverRefund);
      hp.set(beat.targetId, Math.max(0, health - beat.damage));
    } else if (beat.type === 'heal' && health != null) hp.set(beat.targetId, Math.min(actors.find(a => a.id === beat.targetId).maxHp, health + beat.amount));
  }
}

export function reactionLabel(beat, actorId, phase) {
  if (!beat || phase === 'recover') return '';
  if (phase === 'impact' && beat.targetId === actorId) {
    if(beat.supportOutcome)return beat.supportOutcome;
    if (beat.interrupted) return 'INTERRUPTED';
    if (beat.failed) return 'JUTSU DISSIPATES';
    if (beat.defense) return beat.defense.label;
    if (beat.type === 'protect') return 'PROTECTED';
  }
  if (beat.actorId === actorId) {
    if (beat.instinct) return 'INSTINCT';
    if (beat.type === 'protective') return 'PROTECTIVE INSTINCT';
    if (beat.type === 'protect') return 'PROTECT';
  }
  if (phase === 'impact' && beat.defense?.protectorId === actorId) return 'COVER';
  return '';
}

export function reactionAnnouncement(beat, actors, phase) {
  if (!beat) return '';
  const name = id => actors?.find(a => a.id === id)?.name || 'A teammate';
  const action = `${name(beat.actorId)}: ${beat.action || (beat.type === 'heal' ? 'Recovery' : 'Impact')}`;
  if(phase==='impact'&&beat.supportOutcome)return `${name(beat.targetId)}: ${beat.supportOutcome}.`;
  if (phase === 'impact' && beat.interrupted) return `${name(beat.targetId)}: ${beat.interrupted} interrupted.`;
  if (phase === 'impact' && beat.failed) return `${action} dissipates.`;
  if (phase === 'impact' && beat.defense) return `${name(beat.targetId)}: ${beat.defense.label.toLowerCase()}, ${beat.damage} damage taken.`;
  if (beat.type === 'protective') return `${name(beat.actorId)} reacts to ${name(beat.targetId)}. Their next Protect action is strengthened.`;
  if (beat.type === 'protect') return `${name(beat.actorId)} protects ${name(beat.targetId)}.`;
  return beat.instinct ? `${name(beat.actorId)} acts on instinct: ${beat.action}.` : action;
}

