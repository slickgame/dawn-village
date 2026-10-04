// Original generated PNGs are preserved verbatim; existing character art is untouched.
export const SUMMON_ART = Object.freeze({
  'SUM-002': '/images/summons/v86/gamae-idle.png',
  'SUM-008': '/images/summons/v86/seki-idle.png',
  'SUM-013': '/images/summons/v88/yura-idle.png',
  'SUM-018': '/images/summons/v88/roku-idle.png',
  'SUM-023': '/images/summons/v88/rinbo-idle.png'
});
export const summonArt = actor => actor?.kind === 'summon' ? SUMMON_ART[actor.summonId] || null : null;

export function summonEffect(beat, actor) {
  if(beat?.summonVisual)return beat.summonVisual;
  if (!summonArt(actor) || !beat) return null;
  if (actor.summonId === 'SUM-002' && ['Rescue Tongue', 'Tongue Lash', 'Tongue Pull', 'Tongue Snare'].includes(beat.action)) return 'tongue';
  if (actor.summonId === 'SUM-008' && beat.action === 'Constricting Coil') return 'coil';
  return null;
}

export function controlLands(beat) {
  return beat?.type === 'control' && !/RESISTED|BLOCKED|CLONE DIVERSION/.test(beat.controlOutcome || '');
}
