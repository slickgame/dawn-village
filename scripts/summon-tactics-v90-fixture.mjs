import {fixture,unit} from './summon-presentation-fixture.mjs';
const contact={id:'v90-contact',label:'Straight Punch',category:'Taijutsu',formula:'taijutsu',targetType:'enemy',cost:0,basePower:10,accuracyBase:80,tags:['Contact']};
export function tacticalFixture(id){
 const f=fixture(id.startsWith('gamae')?'SUM-002':'SUM-008'),actor=unit(f.state,f.actorId),target=unit(f.state,f.targetId);
 if(id==='gamae-rescue-tongue'){f.targetId='player-jonin';const ally=unit(f.state,f.targetId);ally.hp=30;ally.formationBand='Front';}
 if(id==='gamae-tongue-pull')target.formationBand='Mid';
 if(id==='gamae-tongue-snare'||id==='seki-constricting-coil'){
  for(const enemy of f.state.combatants.filter(a=>a.side==='enemy')){enemy.formationBand='Mid';enemy.actions=[{...contact,id:'v90-ranged',tags:['Ranged']}];}
  target.actions=[contact];
  if(id==='gamae-tongue-snare')actor.cooldowns={'gamae-tongue-reposition':1};
  else{actor.formationBand='Front';target.conditions={poison:{remaining:3,tier:1,tickDamage:3}};}
 }
 if(id==='seki-venom-fang'){actor.formationBand='Front';target.hp-=10;}
 if(id==='seki-coiling-advance')f.targetId=actor.id;
 return f;
}
export const tacticalCases=[['gamae-rescue-tongue','Rescue Tongue'],['gamae-tongue-pull','Tongue Pull'],['gamae-tongue-snare','Tongue Snare'],['seki-venom-fang','Venom Fang'],['seki-constricting-coil','Constricting Coil'],['seki-coiling-advance','Coiling Advance']];
