import { addSummonSupportBeats } from './summonSupportPresentation.js';
import { summonControlBeats } from './summonPresentationEvents.js';
import { addCombatReactions } from './combatReactions.js';
import { TECHNIQUE_LIBRARY } from './techniques.js';
import { effectKind, effectDelivery } from './combatEffectProfiles.js';
export { effectKind } from './combatEffectProfiles.js';

// Presentation only. Never roll combat RNG or mutate the resolved battle here.
export const BEAT_MS = 820;
export const IMPACT_MS = 340;

export function appendedLogs(before = [], after = []) {
  for (let n = Math.min(before.length, after.length); n >= 0; n--) {
    if (before.slice(before.length - n).every((line, i) => line === after[i])) return after.slice(n);
  }
  return after;
}

export function restingPose(actor, winner) {
  if (actor.hp <= 0) return 'ko';
  if (winner === actor.side) return 'victory';
  if (actor.aiType === 'chakra-mutated-cat' && actor.catAI?.phase === 'pounce') return 'pounceReady';
  if (actor.aiType === 'chakra-mutated-cat' && actor.catAI?.phase === 'recover') return 'exhausted';
  if (actor.casting) return 'handSign';
  if (actor.guarding) return 'guard';
  if (actor.hp / Math.max(1, actor.maxHp) <= .35) return 'exhausted';
  return 'idle';
}

export function animationBeats(before, after) {
  const actors = after?.combatants || [];
  // Resolve exact names only; ambiguous names get the HP-delta fallback below.
  const find = name => {
    const matches = actors.filter(actor => actor.name === name);
    return matches.length === 1 ? matches[0].id : null;
  };
  const beats = summonControlBeats(before, after);
  const damageShown = new Set();
  const healingShown = new Set();
  let itemUse = null;
  const lines = appendedLogs(before?.log, after?.log);
  let receiptIndex = -1;
  for (const beat of beats) {
    const index = lines.findIndex((line, i) => i > receiptIndex && line === beat.logMarker);
    beat.logIndex = index >= 0 ? index : receiptIndex;
    if (index >= 0) receiptIndex = index;
  }
  let logIndex = 0;
  const add = beat => beats.push({ ...beat, logIndex });
  for (const line of lines) {
    let m;
    if ((m = line.match(/^(.+?) uses Heel Pivot and recovers footing; act again immediately\.$/))) {
      const actorId=find(m[1]);
      if(actorId)add({type:'recovery',actorId,action:'Heel Pivot',kind:'melee',recovery:true});
    } else if ((m = line.match(/^(.+?) releases Herbal Irritant toward (.+?)(, but the guard blocks it\.|\.)$/))) {
      const actorId=find(m[1]),targetId=find(m[2]);
      if(actorId&&targetId)add({type:'cast',actorId,targetId,action:'Herbal Irritant',actorPose:'herbalIrritant',kind:'weapon'});
    } else if ((m = line.match(/^(.+?) uses (.+?) on (.+?) for (\d+) damage\.$/))) {
      const actorId = find(m[1]), targetId = find(m[3]);
      if (actorId && targetId) {
        add({ type: 'attack', actorId, targetId, action: m[2], kind: effectKind(m[2]), damage: +m[4] });
        damageShown.add(targetId);
      }
    } else if ((m = line.match(/^(.+?) uses (.+?) on (.+?), but the attack misses\.$/))) {
      const actorId = find(m[1]), targetId = find(m[3]);
      if (actorId && targetId) add({ type: 'miss', actorId, targetId, action: m[2], kind: effectKind(m[2]) });
    } else if ((m = line.match(/^(.+?) uses (.+?), beginning \d+ hand signs?/))) {
      const actorId = find(m[1]);
      if (actorId) add({ type: 'cast', actorId, beginsCast: true, action: m[2], kind: effectKind(m[2]) });
    } else if ((m = line.match(/^(.+?) regenerates (\d+) HP\.$/))) {
      const targetId=find(m[1]);if(targetId){add({type:'heal',actorId:targetId,targetId,action:'Regeneration',amount:+m[2],kind:'heal',summonVisual:'regeneration',supportOutcome:`REGEN +${m[2]}`});healingShown.add(targetId);}
    } else if ((m = line.match(/^(.+?) takes (\d+) (Burn|Poison) damage\.$/))) {
      const targetId=find(m[1]);if(targetId){add({type:'hit',targetId,damage:+m[2],kind:m[3]==='Burn'?'fire':'chakra'});damageShown.add(targetId);}
    } else if ((m = line.match(/^(.+?) recovers (\d+) HP\.$/))) {
      const targetId = find(m[1]);
      if (targetId) {
        const item = itemUse?.targetId === targetId && itemUse.logIndex === logIndex - 1 ? itemUse : null;
        add({ type: 'heal', actorId: item?.actorId || targetId, targetId, ...(item ? { action: item.action } : {}), amount: +m[2], kind: 'heal' });
        healingShown.add(targetId); itemUse = null;
      }
    } else if ((m = line.match(/^(.+?) uses (Prepared Draw|Rallying Signal|Anchored Step|Low Berm|Covering Retreat|Clearing Gust|Quiet Footfall|Call the Opening) on (.+?)\.$/))) {
      const actorId=find(m[1]),targetId=find(m[3]);
      if(actorId&&targetId)add({type:'support',actorId,targetId,action:m[2],kind:m[2]==='Clearing Gust'?'wind':m[2]==='Quiet Footfall'?'chakra':m[2]==='Prepared Draw'?'weapon':'melee'});
    } else if ((m = line.match(/^(.+?) uses Firm Grip on (.+?)\.$/))) {
      const actorId=find(m[1]),targetId=find(m[2]);
      if(actorId&&targetId)add({type:'support',actorId,targetId,action:'Firm Grip',kind:'chakra'});
    } else if ((m = line.match(/^(.+?) uses Crosswind Nudge on (.+?)\.$/))) {
      const actorId=find(m[1]),targetId=find(m[2]);
      if(actorId&&targetId)add({type:'support',actorId,targetId,action:'Crosswind Nudge',kind:'wind'});
    } else if ((m = line.match(/^(.+?) uses (.+?) on (.+?)\.$/))) {
      itemUse = { actorId: find(m[1]), action: m[2], targetId: find(m[3]), logIndex };
    } else if ((m = line.match(/^(.+?) deals (\d+) damage to (.+?)\.$/))) {
      const targetId = find(m[3]);
      if (targetId) {
        add({ type: 'attack', actorId: itemUse?.actorId || targetId, targetId, action: m[1], kind: effectKind(m[1]), damage: +m[2] });
        damageShown.add(targetId);
      }
    } else if ((m = line.match(/^(.+?) uses (.+?) and braces/))) {
      const actorId = find(m[1]);
      if (actorId) add({ type: 'guard', actorId, kind: 'guard', action: m[2] });
    } else if ((m = line.match(/^(.+?) uses (.+?), making the next clean hit harder to land\.$/))) {
      const actorId = find(m[1]);
      if (actorId) add({ type: 'guard', actorId, action: m[2], kind: effectKind(m[2]) });
    } else if ((m = line.match(/^(.+?)(?: charges Chakra| uses Chakra Focus| prepares a Substitution response)/))) {
      const actorId = find(m[1]);
      if (actorId) add({ type: 'cast', actorId, kind: /Substitution/.test(line) ? 'smoke' : 'chakra', action: /Substitution/.test(line) ? 'Substitution' : 'Chakra Focus' });
    }
    logIndex++;
  }
  addSummonSupportBeats(beats,before,after,lines);
  addCombatReactions(beats, before, after, lines);
  // Combat logs are capped. Preserve feedback for changes whose lines rolled off,
  // damage-over-time, and future actions not yet recognized above.
  for (const actor of actors) {
    const old = before?.combatants?.find(a => a.id === actor.id);
    if (!old) continue;
    if (actor.hp < old.hp && !damageShown.has(actor.id)) beats.push({ type: 'hit', targetId: actor.id, damage: old.hp - actor.hp, kind: 'melee' });
    if (actor.hp > old.hp && !healingShown.has(actor.id)) beats.push({ type: 'heal', actorId: actor.id, targetId: actor.id, amount: actor.hp - old.hp, kind: 'heal' });
  }
  beats.sort((a, b) => (a.logIndex ?? Infinity) - (b.logIndex ?? Infinity));
  const enriched = beats.map(({ logIndex, ...beat }) => {
    if (!beat.action || beat.type === 'control') return beat;
    const actor = actors.find(candidate => candidate.id === beat.actorId);
    const action = actor?.actions?.find(candidate => candidate.label === beat.action)
      || TECHNIQUE_LIBRARY[beat.action] || {};
    const kind = beat.action==='Firm Grip'?'chakra':beat.recovery ? 'melee' : beat.type === 'heal' ? 'heal' : effectKind(beat.action, action);
    const delivery = effectDelivery(kind, action);
    const actorPose = ['Prepared Draw','Rallying Signal','Covering Retreat','Call the Opening'].includes(beat.action)?'guard':beat.recovery ? 'dodge' : actor?.aiType === 'herb-claimant' ? (beat.action==='Field Dressing'?'fieldDressing':beat.action==='Herbal Irritant'?'herbalIrritant':action.pose||'attack')
      : actor?.aiType === 'chakra-mutated-cat' && ['attack','miss'].includes(beat.type) ? action.pose || 'swipe'
      : ['kindling-touch','static-touch'].includes(action.id)&&['attack','miss'].includes(beat.type)?'attack'
      : beat.type === 'protective' ? 'idle'
      : ['guard', 'protect'].includes(beat.type) ? 'guard'
      : beat.type === 'interrupt' ? 'hitLight'
      : ['cast', 'heal'].includes(beat.type) || !['weapon', 'melee'].includes(kind) ? 'handSign' : 'attack';
    return { ...beat, kind, delivery, actorPose };
  });
  // One release, with separate resolved outcomes for each Fan target.
  const grouped = [];
  for (const beat of enriched) {
    const previous = grouped.at(-1);
    if (['attack', 'miss'].includes(beat.type) && beat.action === 'Shuriken Fan'
        && previous?.action === beat.action && previous.actorId === beat.actorId
        && ['attack', 'miss'].includes(previous.type) && !previous.impacts
        && previous.targetId !== beat.targetId) {
      grouped[grouped.length - 1] = { ...previous, type: 'attack', impacts: [previous, beat] };
    } else grouped.push(beat);
  }
  return grouped;
}

export const beatImpacts = beat => beat?.impacts || (beat ? [beat] : []);


