import SummonEffect from './SummonEffect.jsx';
import {summonEffect} from './summonArt.js';
import React, { useLayoutEffect, useState } from 'react';
import JutsuEffect, { GroundTrail, CoverLink } from './JutsuEffect.jsx';
import { effectDelivery, effectEndpoint, effectTiming } from './combatEffectProfiles.js';

export default function CombatAnimationEffects({ frame, stageRef, reduced }) {
  const props = { frame, stageRef, reduced };
  if (!frame?.beat.impacts) return <SingleTargetEffects {...props}/>;
  return frame.beat.impacts.map((hit, index) => <SingleTargetEffects key={hit.targetId} {...props} suppressCharge={index > 0} frame={{...frame, beat:{...frame.beat, ...hit}}}/>);
}

function SingleTargetEffects({ frame, stageRef, reduced, suppressCharge = false }) {
  const [points, setPoints] = useState(null);
  const actorId = frame?.beat.actorId, targetId = frame?.beat.targetId;
  const protectorId = frame?.beat.defense?.protectorId;
  useLayoutEffect(() => {
    const stage = stageRef.current;
    if (!stage || !frame) { setPoints(null); return; }
    const measure = () => {
      const area = stage.getBoundingClientRect();
      const scaleX = area.width / (stage.clientWidth || area.width || 1);
      const scaleY = area.height / (stage.clientHeight || area.height || 1);
      const anchor = (id, ground = false, mouth = false) => {
        const fighter = [...stage.querySelectorAll('[data-actor-id]')].find(node => node.dataset.actorId === id);
        const rect = fighter?.querySelector(mouth?'.dv86-summon-art':'.m3-fighter-art')?.getBoundingClientRect();
        return rect ? {
          x: (rect.left - area.left + rect.width * (mouth ? .11 : .5)) / scaleX,
          y: (rect.top - area.top + rect.height * (ground ? .91 : mouth ? .23 : .5)) / scaleY
        } : null;
      };
      setPoints({ mouth: anchor(actorId, false, true), protector: anchor(protectorId), from: anchor(actorId), to: anchor(targetId), fromGround: anchor(actorId, true), toGround: anchor(targetId, true) });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(stage);
    return () => observer.disconnect();
  }, [actorId, targetId, protectorId, frame?.phase, stageRef]);
  if (reduced || !frame || !points) return null;
  const { beat, phase } = frame;
  const timing = beat.timing || effectTiming(beat);
  const delivery = beat.delivery || effectDelivery(beat.kind);
  const { from, to, fromGround, toGround, protector, mouth } = points;
  const summon=summonEffect(beat,frame.actors?.[actorId]);
  const self = ['cast', 'guard', 'protective'].includes(beat.type);
  const attacks = ['attack', 'miss'].includes(beat.type);
  const charge = !suppressCharge && phase === 'windup' && attacks && !['weapon', 'melee'].includes(beat.kind);
  const release = phase === 'release' && attacks && from && to;
  const target = delivery === 'ground' ? toGround : to;
  const origin = delivery === 'ground' ? fromGround : from;
  const end = origin && target ? effectEndpoint(origin, target, beat.type === 'miss') : null;
  const strong = beat.damage / Math.max(1, frame.actors?.[targetId]?.maxHp || 100) >= .18;
  return <div className="m4-combat-fx-layer" data-effect-target={targetId} data-effect-phase={phase} aria-hidden="true">
    {summon&&<SummonEffect kind={summon} beat={beat} phase={phase} from={summon==='tongue'?(mouth||from):from} to={beat.type==='miss'?end:to} timing={timing}/>}
    {self && phase !== 'recover' && from &&
      <JutsuEffect key={`self-${beat.eventId}`} kind={beat.type === 'protective' ? 'chakra' : beat.kind} phase="self" point={from} duration={timing.recover} guard={beat.type === 'guard'}/>}
    {charge && from && <JutsuEffect key={`charge-${beat.eventId}`} kind={beat.kind} phase="charge" point={from} duration={timing.windup}/>}
    {release && delivery === 'projectile' && (beat.action==='Double Needle'?[-4,4].map(offset=><JutsuEffect key={offset} kind={beat.kind} phase="travel" point={{...from,y:from.y+offset}} end={{...end,y:end.y+offset}} duration={timing.travel}/>):<JutsuEffect key={`travel-${beat.eventId}`} kind={beat.kind} phase="travel" point={from} end={end} duration={timing.travel}/>)}
    {release && delivery === 'ground' && fromGround && end && (beat.kind==='water'?<JutsuEffect kind="water" phase="travel" point={fromGround} end={end} duration={timing.travel}/>:<GroundTrail from={fromGround} to={end} duration={timing.travel}/>)}
    {release && delivery === 'illusion' && end && <JutsuEffect key={`illusion-${beat.eventId}`} kind="genjutsu" phase="illusion" point={end} duration={timing.travel}/>}
    {phase === 'impact' && target && beat.damage > 0 &&
      <JutsuEffect key={`impact-${beat.eventId}`} kind={beat.kind} phase="impact" point={target} duration={timing.recover - timing.impact} strong={strong}/>}
    {phase === 'impact' && to && beat.defense &&
      <JutsuEffect key={`defense-${beat.eventId}`} kind={beat.defense.kind} phase="impact" point={to} duration={timing.recover - timing.impact} guard/>}
    {phase === 'impact' && to && (beat.interrupted || beat.failed) &&
      <JutsuEffect key={`break-${beat.eventId}`} kind="chakra" phase="disrupt" point={to} duration={timing.recover - timing.impact}/>}
    {phase === 'impact' && to && beat.defense && protector &&
      <CoverLink from={protector} to={to} duration={timing.recover - timing.impact}/>}
    {beat.type === 'protect' && ['release', 'impact'].includes(phase) && from && to && <>
      <CoverLink from={from} to={to} duration={timing.recover - timing.windup}/>
      <JutsuEffect kind="guard" phase="self" point={to} duration={timing.recover - timing.windup} guard/>
    </>}
    {phase === 'impact' && to && beat.type === 'heal' &&
      <JutsuEffect key={`heal-${beat.eventId}`} kind="heal" phase="self" point={to} duration={timing.recover - timing.impact}/>}
    {beat.type==='support'&&['Rallying Signal','Covering Retreat','Call the Opening'].includes(beat.action)&&phase==='release'&&from&&to&&<CoverLink from={from} to={to} duration={timing.travel}/>}
    {beat.type==='support'&&!['Rallying Signal','Covering Retreat','Call the Opening'].includes(beat.action)&&phase==='release'&&from&&to&&<JutsuEffect kind={beat.kind} phase="travel" point={from} end={to} duration={timing.travel}/>}
    {beat.type==='support'&&!['Rallying Signal','Covering Retreat','Call the Opening'].includes(beat.action)&&phase==='impact'&&to&&<JutsuEffect kind={beat.kind} phase="self" point={to} duration={timing.recover-timing.impact}/>}
  </div>;
}

