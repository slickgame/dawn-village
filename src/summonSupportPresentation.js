export function addSummonSupportBeats(beats,before,after,lines) {
 const actors=after.combatants||[],find=name=>{const matches=actors.filter(a=>a.name===name);return matches.length===1?matches[0]:null;};
 const supportNames=['Regenerative Coat','Protective Mucus','Purifying Film','Loyal Rush'];
 for(const [index,line] of lines.entries()){
  let m=line.match(/^(.+?) uses (Regenerative Coat|Protective Mucus|Purifying Film|Loyal Rush) on (.+?): (.+)\.$/);
  if(m){const actor=find(m[1]),target=find(m[3]);if(!actor||!target||actor.kind!=='summon')continue;
   const visual=m[2]==='Regenerative Coat'?'regeneration':m[2]==='Protective Mucus'?'barrier':m[2]==='Purifying Film'?'cleanse':m[4].includes('movement only')?'rush':'protect';
   const outcome=visual==='regeneration'?'REGEN I · 2 TURNS':visual==='barrier'?'BARRIER 18':visual==='cleanse'?'CLEANSED':visual==='rush'?'MOVED · OUT OF REACH':'PROTECT READY';
   beats.push({type:'support',actorId:actor.id,targetId:target.id,action:m[2],kind:'chakra',summonVisual:visual,supportOutcome:outcome,logIndex:index,
    updates:[{id:actor.id,chakra:actor.chakra,formationBand:actor.formationBand}],recipientConditions:structuredClone(target.conditions||{})});
  }
  m=line.match(/^(.+?) uses (Guardstaff Intercept to protect|Loyal Rush to intercept the attack on) (.+?)\.$/);
  if(m){const guard=find(m[1]),ally=find(m[3]);if(!guard||!ally)continue;
   const hit=[...beats].reverse().find(b=>b.targetId===guard.id&&['attack','miss'].includes(b.type)&&b.logIndex<=index);
   beats.push({type:'support',actorId:guard.id,targetId:guard.id,protectedId:ally.id,action:m[2].startsWith('Guardstaff')?'Guardstaff Intercept':'Loyal Rush',kind:'guard',summonVisual:'intercept',supportOutcome:'INTERCEPTED',logIndex:hit?hit.logIndex-.1:index,updates:[{id:guard.id,chakra:guard.chakra}]});
  }
  m=line.match(/^(.+?)'s Barrier absorbs (\d+) damage\.$/);
  if(m){const target=find(m[1]);if(!target)continue;const hit=[...beats].reverse().find(b=>b.targetId===target.id&&b.damage!=null&&b.logIndex<=index);
   if(hit){hit.summonVisual='barrier-hit';hit.supportOutcome=`BARRIER ABSORBED ${m[2]}`;hit.barrierAfter=structuredClone(target.conditions?.barrier||null);}
  }
 }
 for(const beat of beats)if(beat.action==='Staff Riposte'&&['attack','miss'].includes(beat.type)){beat.summonVisual='riposte';beat.supportOutcome=beat.type==='miss'?'RIPOSTE · MISS':'RIPOSTE';}
}
