import {summonArt} from './summonArt.js';
import {catFormPose} from './catFormPresentation.js';
import { useEffect, useRef, useState } from 'react';
import { getJoninBattleAsset } from './joninAssets.js';
import { getGeninAsset } from './geninAssets.js';
import { getEnemyAsset } from './enemyAssets.js';
import { effectTiming } from './combatEffectProfiles.js';
import { animationBeats, restingPose, beatImpacts } from './combatAnimation.js';
import { OPENING_MS, HANDOFF_MS, closingDuration } from './combatPresentation.js';

export default function useCombatAnimation(battle, { opening = false } = {}) {
  const artKey = (battle?.combatants || []).map(a => `${a.id}:${a.sourceStudent?.visualProfile?.artSetId || a.name}`).join('|');
  useEffect(() => {
    const images = [];
    const poses = ['fieldDressing', 'herbalIrritant', 'sweep', 'pounceReady', 'pounce', 'swipe', 'idle', 'attack', 'handSign', 'guard', 'dodge', 'hitLight', 'hitHeavy', 'exhausted', 'knockedDown', 'ko', 'victory'];
    const sources = new Set();
    for (const actor of battle?.combatants || []) {
      for (const pose of poses) {
        const src = actor.kind === 'summon' ? summonArt(actor) : actor.kind === 'jonin' ? getJoninBattleAsset('rear', pose) : actor.kind === 'enemy' ? getEnemyAsset(actor, pose) : getGeninAsset(actor.sourceStudent, 'battle', pose);
        if (src) sources.add(src);
      }
    }
    for (const src of sources) { const image = new Image(); image.src = src; images.push(image); }
    return () => { images.length = 0; };
  }, [artKey]);
  const [frame, setFrame] = useState(null);
  const [reduced, setReduced] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [stage, setStage] = useState(() => opening && battle && !battle.winner && !window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'opening' : 'ready');
  const sequenceBefore = useRef(null);
  const timers = useRef(new Set());
  const running = useRef(stage === 'opening');
  const serial = useRef(0);
  const clear = () => { timers.current.forEach(clearTimeout); timers.current.clear(); running.current = false; };
  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const change = () => setReduced(media.matches);
    media.addEventListener('change', change);
    return () => { media.removeEventListener('change', change); clear(); };
  }, []);
  const schedule = (delay, callback) => {
    const timer = setTimeout(() => { timers.current.delete(timer); callback(); }, delay);
    timers.current.add(timer);
  };
  const handoff = () => {
    running.current = false;
    setStage(reduced ? 'ready' : 'handoff');
    if (!reduced) schedule(HANDOFF_MS, () => setStage('ready'));
  };
  const open = nextBattle => {
    clear(); setFrame(null); sequenceBefore.current = null;
    if (!nextBattle || nextBattle.winner || reduced) { setStage('ready'); return; }
    running.current = true; setStage('opening');
    schedule(OPENING_MS, handoff);
  };
  useEffect(() => {
    // Explicit replays use open(); restored checkpoints skip the entrance.
    // Reschedule on StrictMode's setup/cleanup cycle so input cannot stay locked.
    if (opening) open(battle);
    return clear;
  }, []);
  const finish = after => {
    setFrame(null); sequenceBefore.current = null;
    const hold = closingDuration(after.winner, reduced);
    if (hold) {
      running.current = true; setStage('ending');
      schedule(hold, () => { running.current = false; setStage('ready'); });
    } else if (after.winner) { running.current = false; setStage('ready'); }
    else handoff();
  };
  const play = (before, after) => {
    clear();
    setStage('ready'); sequenceBefore.current = before;
    const beats = animationBeats(before, after).map(beat => ({ ...beat, eventId: ++serial.current, timing: effectTiming(beat) }));
    if (!beats.length) { finish(after); return; }
    running.current = true;
    const actors = Object.fromEntries(before.combatants.map(actor => [actor.id, { ...actor, pose: restingPose(actor) }]));
    const scale = reduced ? .3 : 1;
    const publish = (beat, phase, poses = {}) => setFrame({
      key: ++serial.current, beat, phase,
      actors: Object.fromEntries(Object.entries(actors).map(([id, actor]) => [id, {
        ...actor, catFormPose:catFormPose(actor,beat,phase), pose: actor.hp <= 0 ? poses[id] === 'knockedDown' ? 'knockedDown' : 'ko' : poses[id] || restingPose(actor)
      }]))
    });
    let elapsed = 0;
    beats.forEach((beat, i) => {
      const start = elapsed;
      elapsed += beat.timing.total * scale;
      const attackPose = beat.actorPose || (['cast', 'heal'].includes(beat.type) ? 'handSign' : beat.type === 'guard' ? 'guard' : 'attack');
      const launch = () => {
        const actor = actors[beat.actorId];
        if(actor&&beat.action==='Braced Thrust'&&actor.guarding&&(!actor.guardSource||actor.guardSource==='guard')){actor.guarding=false;actor.guardSource=null;}
        if (actor && (beat.endsCast || ['attack', 'miss', 'interrupt'].includes(beat.type))) {
          actor.casting = null; actor.reservedChakra = 0;
        }
        if (actor && beat.beginsCast) actor.casting = { label: beat.action, remainingSteps: null };
        publish(beat, 'windup', { [beat.actorId]: attackPose });
      };
      if (i === 0) launch(); else schedule(start, launch);
      schedule(start + beat.timing.windup * scale, () => publish(beat, 'release', { [beat.actorId]: attackPose }));
      schedule(start + beat.timing.impact * scale, () => {
        const poses = { [beat.actorId]: attackPose };
        for (const impact of beatImpacts(beat)) {
          const beat = impact;
          const target = actors[beat.targetId];
          if(beat.summonVisual){
            for(const update of beat.updates||[])if(actors[update.id])Object.assign(actors[update.id],structuredClone(update));
            if(target&&beat.recipientConditions)target.conditions=structuredClone(beat.recipientConditions);
            if(target&&beat.summonVisual==='barrier-hit'){target.conditions={...target.conditions};if(beat.barrierAfter)target.conditions.barrier=structuredClone(beat.barrierAfter);else delete target.conditions.barrier;}
          }
          if (beat.type === 'control') {
            for (const update of beat.updates || []) if (actors[update.id]) Object.assign(actors[update.id], structuredClone(update));
          }
          if (target && beat.type === 'control') {
            if (beat.movement) target.formationBand = beat.movement.to;
            if (beat.bind) target.conditions = { ...target.conditions, bind: { ...beat.bind } };
          }
          if(target&&beat.type==='support'&&['Crosswind Nudge','Prepared Draw','Firm Grip','Low Berm','Anchored Step','Covering Retreat'].includes(beat.action)){
            const id=['Low Berm','Covering Retreat'].includes(beat.action)?'defense-up':beat.action==='Anchored Step'?'slow-ward':beat.action==='Firm Grip'?'damage-up':'accuracy-up';
            const buff=after.combatants.find(a=>a.id===beat.targetId)?.conditions?.[id];
            if(buff)target.conditions={...target.conditions,[id]:{...buff}};
          }
          if(target&&beat.type==='support'&&['Rallying Signal','Anchored Step'].includes(beat.action)&&!after.combatants.find(a=>a.id===beat.targetId)?.conditions?.['off-balance']){target.conditions={...target.conditions};delete target.conditions['off-balance'];}
          if (target && beat.damage != null) {
            target.hp = Math.max(0, target.hp - beat.damage);
            if (beat.defense) target.guarding = false;
            poses[beat.targetId] = target.hp <= 0 ? 'knockedDown' : beat.defense && !beat.interrupted ? 'guard' : beat.damage / Math.max(1, target.maxHp) >= .18 ? 'hitHeavy' : 'hitLight';
          } else if (target && beat.type === 'miss') poses[beat.targetId] = 'dodge';
          else if (target && beat.type === 'heal') { target.hp = Math.min(target.maxHp, target.hp + beat.amount); poses[beat.targetId] = beat.actorId===beat.targetId ? attackPose : 'idle'; }
          if (target && (beat.interrupted || beat.failed)) {
            target.casting = null; target.reservedChakra = 0;
            if (target.hp > 0) poses[beat.targetId] = 'hitLight';
          }
          if (beat.recovery && actors[beat.actorId]) {
            const actor = actors[beat.actorId];
            actor.conditions = { ...actor.conditions };
            delete actor.conditions['off-balance'];
            actor.footingProtection = {armedAt:Number(actor.conditionTurn||0)};
          }
          if (beat.type === 'guard' && actors[beat.actorId]) actors[beat.actorId].guarding = true;
          if (beat.action === 'Substitution' && actors[beat.actorId]) actors[beat.actorId].guarding = true;
          if (beat.type === 'protect' && target && target.hp > 0) { target.guarding = true; poses[beat.targetId] = 'guard'; }
          if (beat.defense?.protectorId && actors[beat.defense.protectorId]?.hp > 0) poses[beat.defense.protectorId] = 'guard';
        }
        // A reaction can mention a fallen teammate; never stand them back up.
        for (const id of Object.keys(poses)) if (actors[id]?.hp <= 0 && poses[id] !== 'knockedDown') poses[id] = 'ko';
        publish(beat, 'impact', poses);
      });
      schedule(start + beat.timing.recover * scale, () => publish(beat, 'recover'));
    });
    schedule(elapsed, () => finish(after));
  };
  return {
    frame, reduced, stage: frame ? 'action' : stage,
    timelineBattle: frame ? sequenceBefore.current : battle,
    busy: !!frame || stage === 'opening' || stage === 'ending', isBusy: () => running.current,
    play, open, reset: () => { clear(); setFrame(null); setStage('ready'); sequenceBefore.current = null; },
    actor: actor => frame?.actors[actor.id] || { ...actor, pose: restingPose(actor, battle?.winner) }
  };
}


