import test from 'node:test';
import assert from 'node:assert/strict';
import {applyFirestormSettlement as apply} from '../src/firestormSettlement.js';
function fixture(status='succeeded'){
 const reservation={id:'CJ-001:1',status,primerId:'fire',partnerId:'wind',primerComponent:'fire-wall',partnerComponent:'vacuum-pull',targetIds:['enemy'],boundary:'Front-Mid',targetBand:'Mid'};
 const geometry={targetIds:['enemy'],boundary:'Front-Mid',targetBand:'Mid'};
 const payload=status==='succeeded'?{...geometry,kind:'fusion',resultId:'COM-001',unmitigatedBudget:40,fullComponents:false}:{...geometry,kind:'reduced-components',burnII:false,components:[{actorId:'fire',componentId:'fire-wall',scale:.6}]};
 return {combatants:[{id:'fire',hp:100,chakra:88},{id:'wind',hp:100,chakra:86},{id:'enemy',hp:100,chakra:0}],firestormReservations:[reservation],firestormSettlements:[{id:reservation.id,status,primerId:'fire',partnerId:'wind',payload}]};
}
const damage=(draft,settlement,roll)=>{draft.combatants[2].hp-=10+Math.floor(roll()*10);return {ok:true};};
const run=(s,opts={})=>apply(s,'CJ-001:1',{fusion:damage,reduced:damage,randomTape:[.5],...opts});
test('atomic success commits effect plus receipt, not input',()=>{const s=fixture(),before=structuredClone(s),r=run(s);assert.equal(r.ok,true);assert.equal(r.state.combatants[2].hp,85);assert.equal(r.randomUsed,1);assert.deepEqual(s,before);assert.equal(r.state.combatants[0].chakra,88);});
test('save reload replay does not invoke adapter or damage twice',()=>{const r=run(fixture()),saved=JSON.parse(JSON.stringify(r.state));const again=run(saved,{fusion:()=>{throw Error('must not run');}});assert.equal(again.ok,true);assert.equal(again.alreadyApplied,true);assert.equal(again.state,saved);assert.equal(saved.combatants[2].hp,85);});
test('failure and cancellation route only to reduced adapter',()=>{for(const status of ['failed','cancelled']){const r=run(fixture(status),{fusion:()=>{throw Error('wrong route');}});assert.equal(r.ok,true);assert.equal(r.state.combatants[2].hp,85);}});
test('missing adapter preserves pending settlement',()=>{const s=fixture(),r=run(s,{fusion:null});assert.equal(r.ok,false);assert.equal(r.state,s);assert.equal(s.firestormEffectReceipts,undefined);});
test('throw rolls back partially applied multi-target effects',()=>{const s=fixture(),r=run(s,{fusion:d=>{d.combatants[2].hp=1;throw Error('interrupted resolver');}});assert.equal(r.ok,false);assert.equal(r.state,s);assert.equal(s.combatants[2].hp,100);});
test('exhausted tape rolls back; retry deterministically succeeds',()=>{const s=fixture(),r=run(s,{randomTape:[]});assert.equal(r.ok,false);assert.equal(s.combatants[2].hp,100);assert.deepEqual(run(s).state,run(JSON.parse(JSON.stringify(s))).state);});
test('invalid random samples rejected before effects',()=>{for(const tape of [[NaN],[1],[-.1],null]){let called=false;const r=run(fixture(),{randomTape:tape,fusion:()=>{called=true;}});assert.equal(r.ok,false);assert.equal(called,false);}});
test('duplicate or missing settlement rejected',()=>{const s=fixture();s.firestormSettlements.push(structuredClone(s.firestormSettlements[0]));assert.equal(run(s).ok,false);s.firestormSettlements=[];assert.equal(run(s).ok,false);});
test('active or mismatched reservation rejected',()=>{for(const key of ['status','primerId']){const s=fixture();s.firestormReservations[0][key]='wrong';assert.equal(run(s).ok,false);}});
test('altered already-applied settlement rejected',()=>{const s=run(fixture()).state;s.firestormSettlements[0].payload.unmitigatedBudget=90;assert.equal(run(s).ok,false);});
test('uncommitted targets and geometry rejected',()=>{for(const change of [{targetIds:['new']},{targetBand:'Back'},{boundary:'Mid-Back'}]){const s=fixture();Object.assign(s.firestormSettlements[0].payload,change);assert.equal(run(s).ok,false);}});
test('no full component damage, fusion on failure or BurnII fallback',()=>{for(const [status,change]of [['succeeded',{fullComponents:true}],['failed',{burnII:true}],['failed',{kind:'fusion',resultId:'COM-001',unmitigatedBudget:40,fullComponents:false}]]){const s=fixture(status);Object.assign(s.firestormSettlements[0].payload,change);assert.equal(run(s).ok,false);}});
test('cancelled partner fallback and duplicate component refused',()=>{for(const status of ['cancelled','failed']){const s=fixture(status),p=s.firestormSettlements[0].payload;p.components.push(status==='cancelled'?{actorId:'wind',componentId:'vacuum-pull',scale:.6}:{...p.components[0]});assert.equal(run(s).ok,false);}});
test('adapter cannot repay resources or rewrite knowledge/receipts',()=>{for(const mutate of [d=>d.combatants[0].chakra-=12,d=>d.comboKnowledge={free:true},d=>d.firestormSettlements=[],d=>d.firestormEffectReceipts={fake:true}]){const s=fixture(),r=run(s,{fusion:d=>{mutate(d);return {ok:true};}});assert.equal(r.ok,false);assert.equal(r.state,s);}});
test('negative HP and unsuccessful/async adapter results rejected',()=>{for(const resolver of [d=>{d.combatants[2].hp=-1;return {ok:true};},()=>({ok:false}),()=>Promise.resolve({ok:true})])assert.equal(run(fixture(),{fusion:resolver}).ok,false);});
