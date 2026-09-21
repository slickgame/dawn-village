import {projectileShortage} from './fieldInventory.js';
// Deterministic role decisions; normal attack resolution still owns hit/damage rolls.
export function resolveSupplyBandit(state,actor,attack){
 const allies=state.combatants.filter(a=>a.side==='ally'&&a.hp>0).sort((a,b)=>a.id.localeCompare(b.id));
 if(!allies.length)return {...state,turnIndex:state.turnIndex+1};
 const cycle=actor.supplyCycle||0;
 const patch=(next,changes,line)=>({...next,combatants:next.combatants.map(a=>a.id===actor.id?{...a,...changes}:a),log:[...(next.log||[]),...(line?[line]:[])].slice(-18)});
 const wait=(changes,line)=>patch({...state,turnIndex:state.turnIndex+1},changes,line);
 if(actor.openingDelay)return wait({openingDelay:false},`${actor.name} returns from chasing the visual clone. His first action is lost.`);
 if(actor.aiType==='supply-bruiser'&&cycle%2===0)return wait({guarding:true,supplyCycle:cycle+1},`${actor.name} braces in front of the cargo. He will strike on his next turn.`);
 const action=actor.aiType==='supply-scout' ? actor.actions.find(a=>a.label==='Kunai Throw'&&!projectileShortage(actor.supplies,a.id).length)||actor.actions.find(a=>a.label==='Straight Punch') : actor.actions.find(a=>a.label==='Driving Strike'&&actor.chakra>=a.cost)||actor.actions.find(a=>a.label==='Straight Punch');
 if(!action)return wait({supplyCycle:cycle+1},`${actor.name} repositions.`);
 const target=allies[(actor.aiType==='supply-bruiser'?Math.floor(cycle/2):cycle)%allies.length];
 return patch(attack(state,actor,action,target.id),{supplyCycle:cycle+1,guarding:false},null);
}
