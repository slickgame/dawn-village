import assert from 'node:assert/strict';
import { test } from 'node:test';
import { acceptCat, deployCat, fileCat } from '../src/catMission.js';
import { acceptHerb, deployHerb, fileHerb } from '../src/herbMission.js';
import { generateSquad } from '../src/generator.js';
import { ensureIntegratedRun } from '../src/trainingIntegration.js';
import { ensureMissionState } from '../src/missionGeneration.js';
import { beginMissionDeployment, setMissionDeploymentSlot, setMissionDeploymentLeader } from '../src/missionDeployment.js';
import { beginPacking, changePacking, packedTotals } from '../src/missionPacking.js';
import { carriedCount, carrierLimit, decideFieldFind, offerFieldFind } from '../src/carriedSupplies.js';
import { createCombatItemInventory } from '../src/fieldInventory.js';
import { routeFieldState } from '../src/routeFieldState.js';
import { dismissRouteOutcome, enterRouteNode, resolveRouteNode, routeActivityAdaptation, routeStatus, withdrawRoute } from '../src/missionRoute.js';
import { createFieldMoment, hasFieldMomentPair, relationshipChoicesFor } from '../src/fieldRelationships.js';
import { relationshipEdge } from '../src/relationships.js';
import { fieldPackHandoffCandidates } from '../src/fieldPackHandoff.js';

const JONIN = 'player-jonin';
const RATION = 'chakra-ration';
const FIELD_KIT = 'first-aid-kit';
const engines = {
 cat: {accept:acceptCat, deploy:deployCat, file:fileCat},
 herb: {accept:acceptHerb, deploy:deployHerb, file:fileHerb},
};
const clone = run => JSON.parse(JSON.stringify(run));
const field = routeFieldState;
const map = run => field(run).routeMap;
const owner = (run, id) => id === JONIN ? run.jonin : run.squad.find(person => person.id === id);
const development = (run, id) => id === JONIN ? run.jonin : owner(run, id).development;
const fatigue = (run, id) => development(run, id).fatigue;
const nextNode = run => map(run).nodes.find(node => routeStatus(map(run), node) === 'Reachable');
const report = run => run.lastMissionReport;

test('cache gear takes up an ordinary slot when offering to carry rations', () => {
 const {run, helperId, carrierId} = fixture('cat');
 const canOffer = () => fieldPackHandoffCandidates(run).some(p => p.helperId === helperId && p.carrierId === carrierId);
 assert.equal(canOffer(), true);
 field(run).carriedCacheGear = {[helperId]:{'trail-boots':1}};
 assert.equal(canOffer(), false);
});

function fixture(kind, {
 roles = 'mentor-helps', carrierFatigue = 6, helperFatigue = 0, helperSlots = 2, carrierRations = 2,
 carrierKits = 1, sealedRations = 1, carrierTrait = 'Patient', helperTrait = 'Protective', legacy = false, routePools = true,
} = {}) {
 const seed = `pack-handoff-${kind}-${roles}`;
 const squad = generateSquad(seed).map((student, index) => {
  const {goal, ...hidden} = student.hidden;
  return {...student, name:['Aki','Nara','Kiyo'][index], age:22,
   hidden:{...hidden, coreTrait:'Patient'}, visible:{...student.visible, techniques:['Storage Seal']}};
 });
 let run = ensureMissionState(ensureIntegratedRun({seed, day:2, ryo:0,
  jonin:{name:'Sensei', primary:'Ninjutsu', specialty:'Sealing Arts', affinity:'Water',
   knownTechniques:['Storage Seal'], coreTrait:'Patient'},
  squad, fieldInventory:{items:{[RATION]:15,[FIELD_KIT]:22,'reserve-seal':0}},
 }));
 const [first, second, reserve] = run.squad.map(student => student.id);
 const [helperId, carrierId] = roles === 'mentor-helps' ? [JONIN, first]
  : roles === 'mentor-carries' ? [first, JONIN] : [first, second];
 development(run, carrierId).fatigue = carrierFatigue;
 development(run, helperId).fatigue = helperFatigue;
 for (const [id, trait] of [[helperId,helperTrait],[carrierId,carrierTrait]]) {
  const person = owner(run,id);
  person.coreTrait = trait;
  if (id !== JONIN) {
   person.hidden.coreTrait = trait;
   person.visible.coreTrait = trait;
  }
 }
 const {accept, deploy} = engines[kind];
 const accepted = accept(run);
 assert.ok(accepted.ok, accepted.reason);
 const originalStock = createCombatItemInventory(accepted.run);
 run = beginMissionDeployment(accepted.run);
 const team = [helperId, carrierId];
 team.forEach((id,index) => {
  const slot = setMissionDeploymentSlot(run,index,id);
  assert.ok(slot.ok,slot.reason);
  run = slot.run;
 });
 const leader = setMissionDeploymentLeader(run,team.includes(JONIN) ? JONIN : helperId);
 assert.ok(leader.ok,leader.reason);
 run = leader.run;
 if (!legacy) {
  run = beginPacking(run);
  for (const [id, item, quantity, sealed] of [
   [helperId,FIELD_KIT,carrierLimit(helperId)-helperSlots,false],
   [carrierId,FIELD_KIT,carrierKits,false], [carrierId,RATION,carrierRations,false], [carrierId,RATION,sealedRations,true],
  ]) for (let i=0; i<quantity; i++) {
   const packed = changePacking(run,id,item,1,{sealed});
   assert.ok(packed.ok,packed.reason);
   run = packed.run;
  }
 }
 const deployed = deploy(run,{branching:true,routePools});
 assert.ok(deployed.ok, deployed.reason);
 run = deployed.run;
 assert.deepEqual(field(run).actors.map(a=>a.id), team);
 const firstNode = nextNode(run);
 firstNode.event = 'relationship';
 return {run, helperId, carrierId, reserve, originalStock};
}

function beginHandoff(run) {
 const {id} = nextNode(run);
 const entered = enterRouteNode(run,id);
 assert.ok(entered.ok, entered.reason);
 const {moment} = map(entered.run);
 assert.equal(moment?.kind, 'handoff');
 return entered.run;
}

function finishHandoff(run, mode) {
 const outcome = resolveRouteNode(run,{mode},map(run).active);
 assert.ok(outcome.ok,outcome.reason);
 return outcome.run;
}

function assertMovement(before, after, helperId, carrierId, moved) {
 const early = field(before);
 const later = field(after);
 const packs = structuredClone(early.carriedPacks);
 if (moved) {
  packs[helperId] ||= {};
  packs[helperId][RATION] = (packs[helperId][RATION] || 0) + moved;
  packs[carrierId][RATION] -= moved;
  if (packs[carrierId][RATION] === 0 && !Object.hasOwn(later.carriedPacks[carrierId] || {}, RATION)) delete packs[carrierId][RATION];
 }
 assert.deepEqual(later.carriedPacks,packs,'only the offered ready rations change owner');
 assert.deepEqual(packedTotals(later.carriedPacks),packedTotals(early.carriedPacks));
 assert.deepEqual(later.sealedPacks,early.sealedPacks);
 assert.deepEqual(later.departurePacks,early.departurePacks);
 assert.deepEqual(later.inventory,early.inventory);
 assert.deepEqual(later.villageReserve,early.villageReserve);
 assert.deepEqual(later.actors,early.actors);
 assert.deepEqual(after.squad,before.squad);
 assert.deepEqual(after.jonin,before.jonin);
}

for (const kind of Object.keys(engines)) test(`${kind}: handoffs use real packs for both mentor role orders and for independent Genin`, () => {
 for (const roles of ['mentor-helps','mentor-carries','peers']) {
  const {run, helperId, carrierId, originalStock} = fixture(kind,{roles});
  assert.equal(hasFieldMomentPair(run),true);
  assert.equal(routeActivityAdaptation(run,nextNode(run)),null);
  const [expected, ...rest] = fieldPackHandoffCandidates(run);
  assert.deepEqual(rest,[]);
  assert.deepEqual([
   expected.helperId,expected.carrierId,expected.itemId,expected.quantity,
   expected.helperLoad,expected.helperCapacity,expected.carrierFatigue,
  ],[helperId,carrierId,RATION,2,carrierLimit(helperId)-2,carrierLimit(helperId),6]);
  assert.equal(field(run).sealedPacks[carrierId][RATION],1);

  const active = beginHandoff(run);
  const {moment,active:nodeId} = map(active);
  assert.deepEqual([moment.fromId,moment.towardId],[helperId,carrierId]);
  assert.deepEqual([moment.fromName,moment.towardName],[owner(run,helperId).name,owner(run,carrierId).name]);
  assert.deepEqual(moment.offer,expected);
  assert.deepEqual(relationshipChoicesFor(moment).map(choice=>choice.id),['accept','share','ask','keep']);
  assert.equal(map(active).packHandoffOffered,true);

  const baseline = clone(active);
  const oldCarrierEdge = relationshipEdge(active,carrierId,helperId);
  const oldHelperEdge = relationshipEdge(active,helperId,carrierId);
  for (const [mode,moved] of [['accept',2],['share',1],['ask',1],['keep',0]]) {
   const settled = finishHandoff(active,mode);
   assert.deepEqual(active,baseline,'preview and confirmation leave their inputs untouched');
   assert.deepEqual(finishHandoff(clone(active),mode),settled,'confirmations replay consistently after reload');
   assertMovement(active,settled,helperId,carrierId,moved);
   const {packHandoff,outcome} = map(settled);
   assert.equal(outcome.response,mode);
   assert.deepEqual(outcome.packHandoff,packHandoff);
   assert.deepEqual([
    packHandoff.response,packHandoff.nodeId,packHandoff.stage,packHandoff.moved,
    packHandoff.helperId,packHandoff.carrierId,packHandoff.itemId,
   ],[mode,nodeId,1,moved,helperId,carrierId,RATION]);
   assert.equal(packHandoff.helperAfter,carriedCount(field(active).carriedPacks[helperId])+moved);
   assert.equal(packHandoff.carrierAfter,carriedCount(field(active).carriedPacks[carrierId])-moved);
   assert.equal(packHandoff.helperItemAfter,packHandoff.helperItemCount+moved);
   assert.equal(packHandoff.carrierItemAfter,packHandoff.carrierItemCount-moved);
   assert.equal(packHandoff.declined,false);
   assert.equal(resolveRouteNode(settled,{mode},nodeId).ok,false);
   assert.equal(fatigue(settled,carrierId),6);
   assert.equal(fatigue(settled,helperId),0);
   const carrierEdge = relationshipEdge(settled,carrierId,helperId);
   const helperEdge = relationshipEdge(settled,helperId,carrierId);
   if (!moved) assert.deepEqual(carrierEdge,oldCarrierEdge);
   else {
    assert.equal(carrierEdge.memories.at(-1).type,mode==='share'?'shared-responsibility':'protective-trust');
    assert.equal(carrierEdge.memories.at(-1).trigger,'Pack handoff');
    assert.equal(carrierEdge.memories.at(-1).missionId,active.missions.activeMission.id);
    assert.ok(carrierEdge.trust > oldCarrierEdge.trust);
   }
   if (mode === 'share') assert.equal(helperEdge.memories.at(-1).type,'shared-responsibility');
   else assert.deepEqual(helperEdge,oldHelperEdge);

   const hydrated = ensureIntegratedRun(clone(settled));
   assert.deepEqual(map(hydrated).outcome,outcome);
   assert.deepEqual(map(hydrated).packHandoff,packHandoff);
   assertMovement(active,hydrated,helperId,carrierId,moved);
   const dismissed = dismissRouteOutcome(hydrated);
   assert.ok(dismissed.ok,dismissed.reason);
   assert.deepEqual(map(dismissed.run).packHandoff,packHandoff);
   assert.notEqual(createFieldMoment(dismissed.run,nextNode(dismissed.run).id)?.kind,'handoff');
   const withdrawn = withdrawRoute(dismissed.run);
   assert.ok(withdrawn.ok,withdrawn.reason);
   const filed = engines[kind].file(withdrawn.run);
   assert.ok(filed.ok,filed.reason);
   assert.deepEqual(report(filed.run).routeMap.packHandoff,packHandoff);
   assert.deepEqual(report(filed.run).inventory,field(active).inventory);
   assert.deepEqual(createCombatItemInventory(filed.run),originalStock);
   assert.deepEqual(relationshipEdge(filed.run,carrierId,helperId).memories,
    relationshipEdge(settled,carrierId,helperId).memories);
   assert.equal(engines[kind].file(filed.run).ok,false);
  }
 }
});

test('fatigue, actual ready rations, and two ordinary pack slots govern eligibility on both routes', () => {
 for (const kind of Object.keys(engines)) for (const [name,options] of [
  ['carrier below fatigue threshold',{carrierFatigue:5}],
  ['helper has only one slot',{helperSlots:1}],
  ['helper pack is full',{helperSlots:0}],
  ['second ration is under seal',{carrierRations:1,sealedRations:1}],
  ['all rations are under seal',{carrierRations:0,sealedRations:1}],
  ['old mission has no carrier ledger',{legacy:true}],
 ]) {
  const {run} = fixture(kind,{...options,routePools:false});
  const old = clone(run);
  assert.deepEqual(fieldPackHandoffCandidates(run),[],name);
  assert.equal(hasFieldMomentPair(run),false,name);
  assert.match(routeActivityAdaptation(run,nextNode(run)),/eligible pair/,name);
  assert.equal(createFieldMoment(run,nextNode(run).id),null,name);
  const entered = enterRouteNode(run,nextNode(run).id);
  assert.ok(entered.ok,entered.reason);
  assert.equal(map(entered.run).nodes.find(node=>node.id===map(entered.run).active).event,'rest',name);
  assert.deepEqual(run,old,name);
 }
});

test('Proud or Reserved carriers may refuse when asked, and passing by never transfers a ration', () => {
 for (const kind of Object.keys(engines)) for (const carrierTrait of ['Proud','Reserved']) {
  const {run,helperId,carrierId} = fixture(kind,{roles:'mentor-carries',carrierTrait});
  const active = beginHandoff(run);
  const refused = finishHandoff(active,'ask');
  assertMovement(active,refused,helperId,carrierId,0);
  assert.equal(map(refused).outcome.packHandoff.moved,0);
  assert.equal(map(refused).outcome.packHandoff.declined,true);
  assert.equal(map(refused).outcome.packHandoff.response,'ask');
  assert.deepEqual(relationshipEdge(refused,carrierId,helperId),relationshipEdge(active,carrierId,helperId));
  const passed = finishHandoff(active,'skip');
  assertMovement(active,passed,helperId,carrierId,0);
  assert.equal(map(passed).outcome.skipped,true);
  assert.equal(map(passed).packHandoff,undefined);
  const later = dismissRouteOutcome(passed).run;
  assert.notEqual(createFieldMoment(later,nextNode(later).id)?.kind,'handoff');
 }
});

test('handoff confirmation rejects changed ownership, space, fatigue or participant availability atomically', () => {
 for (const kind of Object.keys(engines)) {
  const {run,helperId,carrierId,reserve} = fixture(kind);
  const active = beginHandoff(run);
  for (const [label,invalidate] of [
   ['helper knocked out',r=>{field(r).actors.find(actor=>actor.id===helperId).hp=0;}],
   ['carrier hospitalized',r=>{owner(r,carrierId).hospitalized=true;}],
   ['undeployed helper',r=>{field(r).actors=field(r).actors.filter(actor=>actor.id!==helperId);}],
   ['old slot list dropped helper',r=>{const slots=r.missions.activeMission.deployment.slots; slots[slots.indexOf(helperId)]=null;}],
   ['undeployed Genin substituted',r=>{map(r).moment.offer.carrierId=reserve;}],
   ['promoted carrier',r=>{owner(r,carrierId).rank='Chūnin';}],
   ['carrier fatigue declined',r=>{development(r,carrierId).fatigue=5;}],
   ['helper has filled a slot',r=>{field(r).carriedPacks[helperId][FIELD_KIT]++; field(r).inventory[FIELD_KIT]++;}],
   ['ration was consumed',r=>{field(r).carriedPacks[carrierId][RATION]--; field(r).inventory[RATION]--;}],
   ['pooled ration used before allocation reconciled',r=>{field(r).inventory[RATION]--;}],
   ['ordinary pack ledger removed',r=>{delete field(r).carriedPacks;}],
  ]) {
   const stale = clone(active);
   invalidate(stale);
   const before = clone(stale);
   const attempt = resolveRouteNode(stale,{mode:'accept'},map(stale).active);
   assert.equal(attempt.ok,false,label);
   assert.deepEqual(attempt.run,before,label);
   assert.deepEqual(stale,before,label);
  }
 }
});

test('freed slots really accept a later find while the now-full helper cannot carry it', () => {
 for (const kind of Object.keys(engines)) {
  const {run,helperId,carrierId} = fixture(kind,{carrierKits:4});
  assert.equal(carriedCount(field(run).carriedPacks[carrierId]),carrierLimit(carrierId));
  const moved = finishHandoff(beginHandoff(run),'accept');
  const packed = dismissRouteOutcome(moved).run;
  const key = packed.missions.activeMission.herb ? 'herb' : 'cat';
  const drop = {id:'handoff-downstream-find',label:'Two field supplies',items:{'first-aid-kit':2}};
  packed.missions.activeMission[key] = offerFieldFind(field(packed),drop);
  const found = field(packed);
  assert.equal(carriedCount(found.carriedPacks[helperId]),carrierLimit(helperId));
  assert.equal(carrierLimit(carrierId)-carriedCount(found.carriedPacks[carrierId]),2);
  const collect = {findId:drop.id,mode:'collect'};
  assert.equal(decideFieldFind(packed,{...collect,actorId:helperId}).ok,false);
  const result = decideFieldFind(packed,{...collect,actorId:carrierId});
  assert.ok(result.ok,result.reason);
  const updated = field(result.run);
  assert.equal(updated.inventory[FIELD_KIT],found.inventory[FIELD_KIT]+2);
  assert.equal(carriedCount(updated.carriedPacks[carrierId]),carrierLimit(carrierId));
  assert.deepEqual(updated.carriedPacks[helperId],found.carriedPacks[helperId]);
  assert.equal(updated.inventory[RATION],found.inventory[RATION]);
  assert.deepEqual(updated.routeMap.packHandoff,found.routeMap.packHandoff);
 }
});
