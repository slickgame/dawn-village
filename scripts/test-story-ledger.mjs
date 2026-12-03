import assert from 'node:assert/strict';
import test from 'node:test';
import {storyLedger} from '../src/storyLedger.js';

const MINA='genin-1-305686921', NAORI='genin-0-38244972', ORIN='genin-2-734825333';
const MISSION='cat-v18-rotation-campaign-83';
const DISPUTE=`${MISSION}:1:1:resolved`, CREDIT=`${MISSION}:field-credit:6:0`;
const scene='Mina Sol wanted to double-check a faded route mark. Naori Kade thought the first reading was clear. Neither likes being rushed.';
const result='Neither backs down. Mina Sol carries more resentment toward Naori Kade into the next part of the mission.';
const single='Calico search · All verified findings credited to Mina Sol.';
const shared='Calico search · All verified findings credited to Naori Kade and Mina Sol.';
const original=()=>({id:DISPUTE,type:'field-disagreement',trigger:'disagreement',positive:false,day:1,
 mission:'Missing Cat Recovery',missionId:MISSION,note:result,incident:scene});
const closure=(overrides={})=>({id:'herb:3:1:reconciliation:'+MINA,type:'professional-respect',trigger:'Reconciliation',day:2,
 sourceMemoryId:DISPUTE,note:'The pair agreed how they would call out the next handoff.',...overrides});
const credit=(overrides={})=>({id:CREDIT,day:1,mission:'Missing Cat Recovery',missionId:MISSION,heading:'Calico search',
 fromId:NAORI,fromName:'Naori Kade',towardId:MINA,towardName:'Mina Sol',
 fromContribution:'Naori Kade got the shopkeeper’s account of the sighting.',
 towardContribution:'Mina Sol traced the cat’s pawprints.',writtenText:single,creditedIds:[MINA],
 findings:[{action:'witness',actorId:NAORI,text:'The shopkeeper confirms a sighting.'},
  {action:'prints',actorId:MINA,text:'Pawprints run toward the fish shop.'}],...overrides});
const fixture=()=>({day:3,jonin:{name:'Kaede'},squad:[{id:NAORI,name:'Naori Kade'},
 {id:MINA,name:'Mina Sol'},{id:ORIN,name:'Orin Rasen'}],missions:{activeMission:null,history:[]},
 relationships:{edges:{[MINA+'=>'+NAORI]:{fromId:MINA,fromName:'Mina Sol',towardId:NAORI,towardName:'Naori Kade',
  memories:[],openDisagreements:[original()]}},fieldCreditNotes:[credit()]}});
const edge=run=>run.relationships.edges[MINA+'=>'+NAORI];
function freeze(value) {
 if (value && typeof value==='object') {
  Object.values(value).forEach(freeze);
  Object.freeze(value);
 }
 return value;
}

test('the audited Cat save projects the two actual stories once, in their original directions',()=>{
 const run=fixture(), before=structuredClone(run);
 // Opposite directional cards may both show a field note, and old saves may
 // carry duplicate source rows. The ledger's unit is a real source ID.
 edge(run).openDisagreements.push(original());
 run.relationships.fieldCreditNotes.push(credit());
 const afterDuplicates=structuredClone(run);
 const {open,archive}=storyLedger(freeze(run));
 assert.deepEqual(open.map(({id,kind,status,fromId,towardId})=>({id,kind,status,fromId,towardId})),[
  {id:DISPUTE,kind:'disagreement',status:'open',fromId:MINA,towardId:NAORI},
  {id:CREDIT,kind:'credit',status:'unanswered',fromId:NAORI,towardId:MINA}
 ]);
 assert.deepEqual(archive,[]);
 assert.equal(open[0].title,'A faded route mark');
 assert.equal(open[0].incident,scene);
 assert.equal(open[0].outcome,result);
 assert.equal(open[1].byline,single);
 assert.deepEqual(open[1].findings,before.relationships.fieldCreditNotes[0].findings.map(f=>f.text));
 assert.ok(open.every(row=>row.mission==='Missing Cat Recovery' && row.day===1 && row.canViewRelationship));
 assert.deepEqual(run,afterDuplicates);
});

test('open disputes survive recent history and track only completed incremental steps',()=>{
 const run=fixture();
 edge(run).openDisagreements[0].steps=['cooperate'];
 edge(run).memories=[closure({type:'shared-responsibility'})];
 const {open,archive}=storyLedger(run);
 assert.equal(open[0].id,DISPUTE);
 assert.equal(open[0].progressed,true);
 assert.deepEqual(archive,[]);
 edge(run).openDisagreements=[];
 edge(run).memories.unshift(original());
 assert.ok(!storyLedger(run).archive.some(row=>row.id===DISPUTE));
});

test('explicit saved credit answers archive distinctly, and joint first filing makes no story',()=>{
 for(const [response,expected] of [['both','corrected'],['explain','acknowledged'],['pass','left-as-written']]) {
  const run=fixture();
  run.relationships.fieldCreditNotes=[credit({response,...(response==='both' && {
   creditedIds:[NAORI,MINA],writtenText:shared,originalWrittenText:single
  })})];
  const {open,archive}=storyLedger(JSON.parse(JSON.stringify(run)));
  assert.deepEqual(open.map(row=>row.id),[DISPUTE]);
  assert.equal(archive[0].status,expected);
  assert.equal(archive[0].byline,response==='both' ? shared : single);
  assert.equal(archive[0].originalByline,response==='both' ? single : '');
 }
 const run=fixture();
 run.relationships.fieldCreditNotes=[credit({creditedIds:[MINA,NAORI],writtenText:shared})];
 assert.deepEqual(storyLedger(run).archive,[]);
 assert.deepEqual(storyLedger(run).open.map(row=>row.id),[DISPUTE]);
 run.relationships.fieldCreditNotes=[credit({response:'pass'}), credit()];
 assert.equal(storyLedger(run).archive[0].status,'left-as-written');
});

test('archiving a disagreement requires original source evidence and forward mediation',()=>{
 const run=fixture();
 edge(run).openDisagreements=[];
 edge(run).memories=[original(),closure()];
 const {open,archive}=storyLedger(run);
 assert.deepEqual(open.map(row=>row.id),[CREDIT]);
 assert.equal(archive[0].status,'settled');
 assert.equal(archive[0].outcome,closure().note);
 assert.equal(archive[0].incident,scene);
 assert.equal(archive[0].fromId,MINA);
 // The archived original remains visible after its short memory was pruned
 // if the matching source cast and already-offered incident survive in a report.
 edge(run).memories=[closure()];
 assert.deepEqual(storyLedger(run).archive,[]);
 run.missions.history=[{missionId:MISSION,title:'Missing Cat Recovery',routeMap:{moment:{kind:'disagreement',
  id:DISPUTE.slice(0,-':resolved'.length),fromId:MINA,towardId:NAORI,text:scene}}}];
 assert.equal(storyLedger(run).archive[0].incident,scene);
 assert.equal(storyLedger(run).archive[0].day,null);
 run.missions.history[0].routeMap.moment.fromId=ORIN;
 assert.deepEqual(storyLedger(run).archive,[]);
});

test('an offered or historic scene is not proof of a resolved disagreement and the explicit open record wins',()=>{
 const run=fixture();
 edge(run).memories=[original(),closure(),closure({type:'field-reconciliation'})];
 assert.ok(!storyLedger(run).archive.length);
 edge(run).openDisagreements=[];
 edge(run).memories=[original(),closure({type:'field-reconciliation'})];
 assert.ok(!storyLedger(run).archive.length);
 assert.deepEqual(storyLedger(run).open.map(row=>row.id),[CREDIT]);
 delete edge(run).openDisagreements;
 assert.equal(storyLedger(run).open[0].id,DISPUTE);
 edge(run).memories.push(closure());
 assert.equal(storyLedger(run).archive[0].id,DISPUTE);
});

test('unknown, ambiguous or invalid credit records do not invent a story',()=>{
 const run=fixture();
 const unset=credit();
 run.relationships.fieldCreditNotes=[
  credit({id:'duplicate-action',findings:[unset.findings[0],{...unset.findings[1],action:'witness'}]}),
  credit({id:'unknown-finding',findings:[unset.findings[0],{...unset.findings[1],actorId:ORIN}]}),
  credit({id:'phantom-credit',creditedIds:[ORIN]}), credit({id:'empty-note',writtenText:'  '}),
  credit({id:'future-note',day:4}), credit({id:'unknown-response',response:'skip'}),
  credit({id:'wrong-correction',response:'both'}), credit({id:'unknown-day',day:0}),
  credit({id:'uncorroborated-actor',findings:[unset.findings[0]]})
 ];
 assert.deepEqual(storyLedger(run).open.map(row=>row.id),[DISPUTE]);
 assert.deepEqual(storyLedger(run).archive,[]);
 assert.deepEqual(storyLedger(),{open:[],archive:[]});
});

test('visibility does not depend on a route, current availability, or the other relationship direction',()=>{
 const run=fixture();
 run.squad[0].status='hospitalized';
 run.squad[1].rank='Adviser';
 run.missions.activeMission={id:'another-mission',deployment:{slots:[ORIN]}};
 const old=storyLedger(run);
 assert.equal(old.open.length,2);
 assert.ok(old.open.every(row=>row.canViewRelationship));
 run.squad=run.squad.filter(student=>student.id!==NAORI);
 const ledger=storyLedger(run);
 assert.equal(ledger.open.length,2);
 assert.ok(ledger.open.every(row=>!row.canViewRelationship && row.fromName && row.towardName));
});
