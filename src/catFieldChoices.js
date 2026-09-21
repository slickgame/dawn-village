import {reconcileCarriedSupplies} from './carriedSupplies.js';
import {catCloneCasters,attemptCatClone} from './catClone.js';
// Authored field actions: immutable, stage-gated and safe to reload.
export function catFieldChoices(run){
 const s=run.missions?.activeMission?.cat;if(!s)return [];
 const done=s.fieldChoices||[];
 if(s.stage==='pacify')return done.includes('investigate')?[]:[{id:'investigate',title:'Inspect the irrigation drain',detail:'20 min · preserve a contamination lead',art:'tracks'}];
 if(s.stage!=='warning')return [];
 const caster=catCloneCasters(run)[0];
 return [
 {id:'observe',title:'Watch the pounce tell',detail:'10 min · brace its likely first target',art:'rooftop'},
 {id:'decoy',title:'Lead it into an empty lane',detail:caster?'Choose a caster · 4 Chakra · proficiency affects success':'Requires a conscious Clone Technique user with 4 Chakra',art:'shopkeeper',casterId:caster?.id,disabled:!caster},
 {id:'screen',title:'Screen the containment lane',detail:'1 smoke bomb · first landed hit is weakened',art:'market',disabled:!(s.inventory?.['smoke-bomb']>0)}
 ].filter(c=>!done.includes(c.id)&&!c.disabled);
}
export function applyCatFieldChoice(run,id,key,casterId){
 const m=run.missions?.activeMission,s=m?.cat,c=catFieldChoices(run).find(c=>c.id===id);
 if(!s||`${s.stage}:${s.step}`!==key||!c||c.disabled)return {ok:false,run,reason:'This approach is unavailable or already resolved.'};
 const next=structuredClone(s);next.fieldChoices=[...(s.fieldChoices||[]),id];next.step++;
 let text;
 if(id==='observe'){next.minutes+=10;text='The cat pins her ears and rocks backward before leaping. The squad recognizes the tell and braces the teammate she first watches. That teammate starts the fight Guarding.';}
 if(id==='decoy'){const result=attemptCatClone(run,next,casterId,'decoy');if(!result)return {ok:false,run,reason:'Choose an eligible Clone Technique user.'};next.cloneAttempt=result;next.decoySucceeded=result.success;text=result.success?`${result.name}'s clone holds together and leads the cat into the empty lane. The first pounce will pass through it.`:`${result.name}'s clone flickers before the cat commits. The lure fails; 4 Chakra is spent and the cat will target the squad normally.`;text+=` Success chance: ${result.chance}%.`;}

 if(id==='screen'){next.minutes+=5;next.inventory['smoke-bomb']--;text='A smoke bomb obscures the approach behind the cordon. Unable to judge the distance cleanly, the cat will land her first successful strike with reduced force. The bomb is spent now.';}
 if(id==='investigate'){next.minutes+=20;next.contaminationLead={id:`${m.id}:drain-seal`,title:'Damaged seal at the irrigation drain',location:'Market service lane',evidence:'A cracked seal plate and chakra-stained pawprints beside the drain.',status:'Reported · specialist inspection needed'};text='Chakra-stained pawprints lead to a cracked seal plate beside the irrigation drain. The squad marks the location and keeps civilians away without touching the seal. Dawn now has a specific site to inspect; the cause of the leak is still unconfirmed.';}
 next.fieldOutcome={id,art:c.art,text};next.log.push({action:id,text});
 return {ok:true,run:{...run,missions:{...run.missions,activeMission:{...m,cat:reconcileCarriedSupplies(next)}}}};
}
export function applyCatPreparation(run,battle){
 const s=run.missions?.activeMission?.cat;if(!s||battle.missionEncounter?.kind!=='mutant-cat')return battle;
 const choices=s.fieldChoices||[];
 const first=[...battle.combatants].filter(a=>a.side==='ally'&&a.hp>0).sort((a,b)=>a.id.localeCompare(b.id))[0];
 return {...battle,combatants:battle.combatants.map(a=>a.aiType==='chakra-mutated-cat'?{...a,fieldDecoy:s.decoySucceeded===true||(s.decoySucceeded===undefined&&choices.includes('decoy')),weakened:choices.includes('screen')?1:a.weakened,weakenedLabel:choices.includes('screen')?'Smoke-screened':a.weakenedLabel}:choices.includes('observe')&&a.id===first?.id?{...a,guarding:true}:a)};
}
