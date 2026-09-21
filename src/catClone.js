import {createCombat} from './combatFixes.js';
import {proficiencyScoreForActor} from './jutsuProficiency.js';
import {rngFromSeed} from './generator.js';
export function catCloneCasters(run){
 const actors=run.missions?.activeMission?.cat?.actors||[];
 const live=createCombat(run).combatants;
 return actors.filter(a=>a.hp>0&&a.chakra>=4&&a.techniques?.includes('Clone Technique')).map(a=>{const original=live.find(x=>x.id===a.id);const proficiency=proficiencyScoreForActor(original,'Clone Technique')||0;return {...a,proficiency,chance:Math.round(35+.6*proficiency)};});
}
export function attemptCatClone(run,s,actorId,application){
 const caster=catCloneCasters(run).find(a=>a.id===actorId);if(!caster)return null;
 const roll=1+Math.floor(rngFromSeed(`${run.missions.activeMission.id}:clone23:${application}`)()*100);
 s.actors.find(a=>a.id===actorId).chakra-=4;s.minutes+=5;
 return {casterId:actorId,name:caster.name,proficiency:caster.proficiency,chance:caster.chance,roll,success:roll<=caster.chance};
}
