import {rngFromSeed} from './generator.js';
export const HERB_RISK_RATES={D:9200,C:600,B:160,A:35,S:5};
export function herbRisk(id,roll=Math.floor(rngFromSeed(id+':herb-risk28')()*10000)){if(!Number.isInteger(roll)||roll<0||roll>=10000)throw Error('Invalid threat roll');let sum=0;for(const [rank,n]of Object.entries(HERB_RISK_RATES)){sum+=n;if(roll<sum)return rank;}}
export const HERB_WARNINGS={C:'Her guard is practiced. She is prepared to fight for the medicine. Credible C-rank opposition.',B:'She crosses the stream without disturbing the water and spots the squad’s flanking position. An experienced shinobi: B-rank threat.',A:'A precise chakra strike has split the boulder behind her. Your Jonin recognizes elite technique: A-rank threat. A fresh squad is badly outmatched.',S:'Your Jonin recognizes her face from a restricted field bulletin. This is an S-rank combatant. Disengaging is strongly advised.'};
export const HERB_RANK_PAY={D:100,C:300,B:800,A:1800,S:4500}; // A/S prototype economy, not a global rank rebalance.
export function herbEnemy(rank){const n=50;return {id:'herb-claimant',name:'Nao, Wandering Medic',role:'Medic',aiType:'herb-claimant',threatRank:'C',stats:{Strength:n,Agility:n,Perception:n+5,Vitality:n,Chakra:n,Control:n+8,Resolve:n+8},disciplines:{Taijutsu:n,Ninjutsu:n,Genjutsu:n*.5},hpMultiplier:1.8,chakraMultiplier:1.5,affinity:'Wind'};}
export function herbMoves(rank){const bonus=0;const move=(id,label,power,cost,debuff)=>({id,label,menu:'Fight',category:'Taijutsu',tab:'Taijutsu',type:'Taijutsu',targetType:'enemy',pose:id==='nao-sweep'?'sweep':'attack',formula:'taijutsu',tags:['Taijutsu','Melee'],basePower:power+bonus,cost,accuracyBase:92,debuff,description:'A controlled close-range strike.'});return [move('nao-palm','Disrupting Palm',12,6,{label:'Disrupted',baseChance:60}),move('nao-sweep','Low Sweep',8,0,{label:'Off-Balance',baseChance:40})];}
// One preparation turn and one resolution turn. No new initiative rolls.
export function resolveHerbMedic(state,actor,attack){
 const allies=state.combatants.filter(a=>a.side==='ally'&&a.hp>0).sort((a,b)=>a.id.localeCompare(b.id));
 if(actor.hp<=0||!allies.length)return state;
 const cycle=actor.herbCycle||0;
 const finish=(patch,lines=[],targets={})=>({...state,turnIndex:state.turnIndex+1,combatants:state.combatants.map(a=>a.id===actor.id?{...a,...patch}:targets[a.id]?{...a,...targets[a.id]}:a),log:[...state.log,...lines].slice(-18)});
 if(actor.herbIntent){
  const intent=actor.herbIntent;
  if(intent.type==='dressing'){
   const amount=Math.min(Math.ceil(actor.maxHp*.15),actor.maxHp-actor.hp);
   return finish({herbIntent:null,herbDressingUsed:true,hp:actor.hp+amount},[`${actor.name} uses Field Dressing on ${actor.name}.`,`${actor.name} recovers ${amount} HP.`]);
  }
  const target=allies.find(a=>a.id===intent.targetId);
  if(!target)return finish({herbIntent:null},[`${actor.name} puts the pouch away because the marked opponent is no longer standing.`]);
  // Guard completely blocks the powder, providing deterministic counterplay.
  const blocked=target.guarding;
  return finish({herbIntent:null,herbIrritantUsed:true},[`${actor.name} releases Herbal Irritant toward ${target.name}${blocked?', but the guard blocks it.':'.'}`],{[target.id]:blocked?{guarding:false}:{herbalIrritant:true}});
 }
 // A promised palm resolves before a newly eligible supply action.
 if(cycle%3!==1){
  if(actor.hp/actor.maxHp<.4&&!actor.herbDressingUsed)return finish({herbIntent:{type:'dressing'}},[`${actor.name} reaches for a dressing. She will treat herself on her next turn.`]);
  if(actor.hp/actor.maxHp<.7&&!actor.herbIrritantUsed){const target=allies[Math.floor(cycle/3)%allies.length];return finish({herbIntent:{type:'irritant',targetId:target.id,targetName:target.name}},[`${actor.name} readies Herbal Irritant for ${target.name}. Guard before her next turn to block the powder.`]);}
 }
 const set=(s,patch,line)=>({...s,combatants:s.combatants.map(a=>a.id===actor.id?{...a,...patch}:a),log:[...s.log,...(line?[line]:[])].slice(-18)});
 if(cycle%3===0){const target=allies[Math.floor(cycle/3)%allies.length];return finish({herbCycle:cycle+1,guarding:true,herbTarget:target.id},[`${actor.name} braces and watches ${target.name}. A palm strike is coming on her next turn.`]);}
 const target=cycle%3===1?allies.find(a=>a.id===actor.herbTarget):allies[Math.floor(cycle/3)%allies.length];
 if(!target)return finish({herbCycle:cycle+1},[`${actor.name} lowers her hand as the marked opponent falls.`]);
 const action=actor.actions.find(a=>a.id==='nao-palm'&&actor.chakra>=a.cost&&cycle%3===1)||actor.actions.find(a=>a.id==='nao-sweep');
 return set(attack(state,actor,action,target.id),{herbCycle:cycle+1},null);
}
