export function outcomeLabels(beat) {
  if (!beat) return [];
  const labels = [];
  if(beat.supportOutcome)labels.push(beat.supportOutcome);
  if (beat.type === 'control') labels.push(beat.controlOutcome);
  if(beat.type==='support'&&beat.action==='Clearing Gust')labels.push('SMOKE / DUST CLEARED');
  if(beat.type==='support'&&beat.action==='Quiet Footfall')labels.push('QUIET FOOTFALL');
  if(beat.type==='support'&&beat.action==='Call the Opening')labels.push('NEXT ALLY +10 ACCURACY');
  if(beat.type==='support'&&beat.action==='Covering Retreat')labels.push('CONTACT COVER');
  if(beat.type==='support'&&beat.action==='Anchored Step')labels.push('PHYSICAL SLOW WARD');
  if(beat.type==='support'&&beat.action==='Low Berm')labels.push('PROJECTILE COVER');
  if(beat.type==='support'&&beat.action==='Prepared Draw')labels.push('NEXT SWORD +10 ACCURACY');
  if(beat.type==='support'&&beat.action==='Rallying Signal')labels.push('BALANCE RECOVERED');
  if(beat.type==='support'&&beat.action==='Firm Grip')labels.push('PHYSICAL DAMAGE UP');
  if(beat.type==='support'&&beat.action==='Crosswind Nudge')labels.push('NEXT PROJECTILE +10 ACCURACY');
  if (beat.recovery) labels.push('FOOTING RECOVERED', 'ACT AGAIN');
  if (beat.type === 'miss') labels.push('MISS');
  if (beat.type === 'heal') labels.push('HEALED');
  if (beat.defense) labels.push(beat.defense.label);
  if (beat.elementRelation === 'advantage') labels.push('ELEMENTAL ADVANTAGE');
  if (beat.elementRelation === 'resisted') labels.push('ELEMENT RESISTED');
  if (beat.interrupted) labels.push('INTERRUPTED');
  if (beat.failed) labels.push('JUTSU DISSIPATES');
  return labels;
}

export function actionReadout(beat, actors = [], phase) {
  if (!beat) return null;
  if (beat.impacts) {
    const rows = beat.impacts.map(hit => actionReadout(hit, actors, phase));
    return { ...rows[0], target: rows.map(row => row.target).join(' + '),
      detail: ['impact','recover'].includes(phase) ? rows.map(row => `${row.target}: ${row.detail}`).join(' · ') : '' };
  }
  const actor = actors.find(a => a.id === beat.actorId);
  const target = actors.find(a => a.id === beat.targetId);
  const resolved = ['impact', 'recover'].includes(phase);
  const action = beat.action || (beat.type === 'heal' ? 'Recovery' : 'Damage');
  const labels = resolved ? outcomeLabels(beat) : [];
  const amount = resolved && beat.damage != null ? `${beat.damage} damage`
    : resolved && beat.type === 'heal' ? `+${beat.amount} HP` : '';
  return {
    actor: actor?.name || target?.name || 'Combat', action,
    target: target && target.id !== actor?.id ? target.name : '',
    side: actor?.side || target?.side || 'neutral',
    phase: ({ windup: 'Preparing', release: 'Executing', impact: 'Resolved', recover: 'Recovering' })[phase] || '',
    detail: [beat.instinct ? 'INSTINCT' : '', ...labels, amount].filter(Boolean).join(' · ')
  };
}

export function castingReadout(actor, resolving = false) {
  if (!actor?.casting || actor.hp <= 0) return null;
  const cast = actor.casting;
  // Visual beats are not engine timeline steps. Show exact counts at command
  // boundaries, and forming-signs feedback while a resolved sequence plays.
  const remaining = Number.isFinite(cast.remainingSteps) ? Math.max(0, cast.remainingSteps) : null;
  const text = !resolving && remaining != null
    ? remaining === 0 ? 'Jutsu ready' : `${remaining} step${remaining === 1 ? '' : 's'} remaining`
    : 'Forming hand signs';
  return { label: cast.publicLabel||cast.label, text, remaining: resolving ? null : remaining };
}



