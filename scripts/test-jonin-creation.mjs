import assert from 'node:assert/strict';
import {freshCreator,attributeCost,attributeSpent,creatorErrors,finalizeCreator,creationTechnique,techniqueReason,CREATOR_CATALOGUE,CONTRACTS,WEAPONS,startingLoadout} from '../src/joninCreation.js';
import {joninAttribute} from '../src/joninAttributes.js';
import {createCombat,getActionPreview} from '../src/combatTimeline.js';
import {ensureIntegratedRun} from '../src/trainingIntegration.js';
import {ensureEquipmentState} from '../src/equipment.js';
import {handSignCountForAction} from '../src/handSignTimeline.js';
const base=()=>({...freshCreator(),name:'Aki'});
assert.equal(attributeCost(60),0);assert.equal(attributeCost(80),20);assert.equal(attributeCost(90),40);
assert.equal(attributeSpent(base()),140);
assert.equal(creatorErrors(base()).length,0);
assert.throws(()=>finalizeCreator({...base(),name:' '}));
assert.throws(()=>finalizeCreator({...base(),attributes:{...base().attributes,Control:81}}));
assert.throws(()=>finalizeCreator({...base(),primary:'Taijutsu'}));
assert.throws(()=>finalizeCreator({...base(),selectedTechniqueIds:['unknown-move']}));
assert.throws(()=>finalizeCreator({...base(),selectedTechniqueIds:['wind-cutter','wind-cutter']}));
const seven=['wind-cutter','gale-step','focused-gust','crosswind-nudge','clearing-gust','fan-the-embers','sweeping-kick'];
assert.equal(creatorErrors({...base(),selectedTechniqueIds:seven}).length,0);
assert.throws(()=>finalizeCreator({...base(),selectedTechniqueIds:[...seven,'driving-strike']}));
assert.throws(()=>finalizeCreator({...base(),affinity:'Fire',selectedTechniqueIds:seven}));
assert.ok(techniqueReason(base(),{...creationTechnique('chakra-burst'),requires:'projected-strike'}).includes('Projected'));
assert.ok(techniqueReason(base(),creationTechnique('crosscut')).includes('Ninja Tools'));
assert.ok(techniqueReason({...base(),specialty:'Ninja Tools',priorityWeapons:['Staff']},creationTechnique('crosscut')).includes('Sword'));
assert.equal(techniqueReason({...base(),specialty:'Ninja Tools'},creationTechnique('crosscut')),'');
assert.throws(()=>finalizeCreator({...base(),specialty:'Ninja Tools',priorityWeapons:['War Fan'],affinity:'Earth'}));
assert.throws(()=>finalizeCreator({...base(),specialty:'Ninja Tools',priorityWeapons:['Sword','Staff','Senbon']}));
for(const species of CONTRACTS){const j=finalizeCreator({...base(),specialty:'Summoning',contractSpecies:species});assert.equal(j.summonContract.species,species);assert.equal(j.summonContract.sage,false);}
const flex={...base(),specialty:'Generalist',selectedTechniqueIds:['false-sound','minor-veil']};assert.equal(creatorErrors(flex).length,0);assert.throws(()=>finalizeCreator({...flex,selectedTechniqueIds:[...flex.selectedTechniqueIds,'swaying-floor']}));
assert.equal(creatorErrors({...base(),specialty:'Medical Arts',selectedTechniqueIds:['healing-palm']}).length,1);
const finalized=finalizeCreator({...base(),selectedTechniqueIds:seven});
assert.equal('mentorStyle' in finalized,false);assert.equal('doctrine' in finalized,false);
const hydrated=ensureIntegratedRun({seed:'creator-test',jonin:finalized,squad:[]});
assert.deepEqual(hydrated.jonin.knownTechniques,finalized.knownTechniques);
const battle=createCombat(hydrated),actor=battle.combatants.find(c=>c.kind==='jonin');
assert.equal(actor.stats.Control,80);assert.ok(actor.actions.some(a=>a.id==='wind-cutter'));assert.ok(!actor.actions.some(a=>a.id==='ember-shot'));
assert.ok(getActionPreview(battle,actor.id,'wind-cutter',battle.combatants.find(c=>c.side==='enemy').id).maxDamage>0);
for(const weapon of Object.keys(WEAPONS)){
 const j=finalizeCreator({...base(),specialty:'Ninja Tools',priorityWeapons:[weapon]});const b=createCombat({jonin:j,squad:[]});const a=b.combatants.find(c=>c.kind==='jonin');assert.ok(a.actions.some(t=>t.category==='Weapon Arts'),weapon+' basic attack');
}
const two=finalizeCreator({...base(),specialty:'Ninja Tools',priorityWeapons:['War Fan','Chakra Blades']});assert.equal(two.equipmentLoadout.weapon,'war-fan');assert.deepEqual(two.startingReserveEquipment,['chakra-blades']);const reserved=ensureEquipmentState({jonin:two,squad:[],armoryStock:Object.fromEntries(two.startingReserveEquipment.map(id=>[id,1]))});assert.equal(reserved.armoryStock['chakra-blades'],1);
assert.equal(joninAttribute({priorities:{Control:'Exceptional'}},'Control'),92);assert.equal(joninAttribute({},'Control'),72);
for(const t of CREATOR_CATALOGUE){assert.ok(Number.isFinite(t.tp));assert.ok(Number.isInteger(handSignCountForAction(t)));}
console.log('Creator allocation, access, flex limits, equipment, contracts, save hydration and combat integration passed.');

