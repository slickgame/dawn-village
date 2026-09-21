// Natural attacks use the normal accuracy, Guard, damage and timeline resolver.
// AI decisions consume no RNG. The committed target and phase live in the save.
export const MUTANT_CAT_ID = 'chakra-mutated-cat';
const move = (id, label, power, accuracy, cost, pose, description) => ({
 id, label, menu:'Fight', tab:'Taijutsu', category:'Taijutsu', type:'Taijutsu',
 tags:['Natural'], cost, basePower:power, accuracyBase:accuracy, formula:'taijutsu',
 targetType:'enemy', pose, description, requiredEquipment:[], combatUsable:true
});
export const CAT_MOVES = [
 move('cat-swipe','Diagonal Claw Swipe',10,93,0,'swipe','A quick single-target claw strike. Guard reduces its damage.'),
 move('cat-pounce','Chakra Pounce',32,78,6,'pounce','A heavy leap at the previously marked target. A miss costs the cat its next action.')
];
export function mutantCatTemplate(){return {
 id:MUTANT_CAT_ID,name:'Chakra-Mutated Cat',role:'Mutant Cat',aiType:MUTANT_CAT_ID,
 stats:{Strength:66,Agility:52,Perception:53,Vitality:74,Chakra:40,Control:30,Resolve:45},
 disciplines:{Taijutsu:65,Ninjutsu:0,Genjutsu:0},hpMultiplier:2.6,chakraMultiplier:1,affinity:null
};}
export function mutantCatEncounter(mission){return {
 id:`${mission.id}:mutant-cat`,missionId:mission.id,kind:'mutant-cat',dangerous:true,
 trueThreatRank:'C',title:'Contain the Mutated Cat',subtitle:'Subdue alive · Guard the marked target before the pounce',
 enemyCount:1,enemies:[mutantCatTemplate()],initialLog:[
 'The calico swells with unstable chakra. Clear the street and contain her without killing her.',
 'Watch her target: Chakra Pounce lands on her next turn. Guard halves the hit; a miss leaves her recovering.'
 ]
};}
export function catIntent(actor){
 const ai=actor.catAI||{};
 if(actor.hp<=0)return 'Subdued · alive';
 if(ai.phase==='pounce')return `Pounce → ${ai.targetName} · next cat turn`;
 if(ai.phase==='recover')return 'Off balance · skips next action';
 return actor.hp/actor.maxHp<=.35?'Exhausted · claws still dangerous':null;
}
export function resolveMutantCatTurn(state,actor,resolveAttack){
 const allies=state.combatants.filter(a=>a.side==='ally'&&a.hp>0);
 if(!allies.length)return {...state,turnIndex:state.turnIndex+1};
 const ai=actor.catAI||{phase:'stalk',cycle:0};
 const update=(next,patch,text)=>({...next,
  combatants:next.combatants.map(a=>a.id===actor.id?{...a,...patch}:a),
  log:[...(next.log||[]),...(text?[text]:[])].slice(-18)});
 const wait=(patch,text)=>update({...state,turnIndex:state.turnIndex+1},patch,text);
 if(ai.phase==='recover')return wait({catAI:{phase:'swipe',cycle:ai.cycle},pose:'exhausted'},`${actor.name} regains her footing. The missed pounce costs this action.`);
 if(ai.phase==='pounce'){
  if(ai.targetId==='field-clone')return wait({chakra:Math.max(0,actor.chakra-6),fieldDecoy:false,catAI:{phase:'recover',cycle:ai.cycle},pose:'pounce'},`${actor.name} pounces through the visual clone. The illusion breaks; she lands off balance and will spend her next action recovering.`);
  const target=allies.find(a=>a.id===ai.targetId);
  if(!target||actor.chakra<6)return wait({catAI:{phase:'recover',cycle:ai.cycle},pose:'exhausted'},`${actor.name} abandons the leap and loses her footing; she does not switch targets.`);
  const after=resolveAttack(state,actor,actor.actions.find(a=>a.id==='cat-pounce'),target.id);
  let retained=Math.min(state.log.length,after.log.length);
  while(retained>0&&!state.log.slice(-retained).every((line,i)=>line===after.log[i]))retained--;
  const missed=after.log.slice(retained).some(line=>line===`${actor.name} uses Chakra Pounce on ${target.name}, but the attack misses.`);
  return update(after,{catAI:{phase:missed?'recover':'swipe',cycle:ai.cycle},pose:'pounce'},missed?`${actor.name} lands off balance. She will spend her next action recovering.`:null);
 }
 // Rotate targets in stable ID order rather than relentlessly finishing low-HP students.
 const targets=[...allies].sort((a,b)=>a.id.localeCompare(b.id));
 const target=targets[(ai.cycle||0)%targets.length];
 if(ai.phase==='swipe'||actor.chakra<6){
  const after=resolveAttack(state,actor,actor.actions.find(a=>a.id==='cat-swipe'),target.id);
  return update(after,{catAI:{phase:'stalk',cycle:(ai.cycle||0)+1}},null);
 }
 return wait({catAI:{phase:'pounce',cycle:ai.cycle||0,targetId:actor.fieldDecoy?'field-clone':target.id,targetName:actor.fieldDecoy?'visual clone':target.name},pose:'pounceReady'},`${actor.name} crouches for Chakra Pounce, watching ${actor.fieldDecoy?'the visual clone':target.name}. She will leap on her next turn.`);
}
