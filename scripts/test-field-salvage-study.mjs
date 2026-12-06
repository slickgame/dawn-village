import assert from 'node:assert/strict';
import {test} from 'node:test';
import {applyFieldSalvageStudy,fieldSalvageStudy} from '../src/fieldSalvageStudy.js';

const packActor='akira';
function victory(contract, extras={}) {
  const cat=contract==='cat', missionId='disposable-'+contract, encounter=missionId+(cat?':mutant-cat':':nao');
  const find={id:cat?encounter:missionId+':nao-victory',missionId,channel:'victory',
    rarity:'Common',label:'Seeded physical reward',items:cat?{'first-aid-kit':1}:{'stabilizing-salve':1},...extras};
  const insight={id:'insight',technique:true,label:'Mutant Cat Form insight',items:{}};
  const state={stage:cat?'pacify':'harvest',inventory:{'first-aid-kit':1},
    carriedPacks:{[packActor]:{'first-aid-kit':1}},pendingFinds:[find],
    loot:[{...find,status:'pending',items:{},offeredItems:find.items},insight]};
  return {ryo:9,missions:{history:[],activeMission:{id:missionId,status:'deployed',reward:{gross:450},
    encounterState:{status:'victory',spec:{id:encounter}},[contract]:state}}};
}
const field=(run,contract)=>run.missions.activeMission[contract];
const cases={
  a:[{'first-aid-kit':1,'smoke-bomb':1},{'stabilizing-salve':1,'field-medicine':1}],
  b:[{'first-aid-kit':1,'chakra-ration':2},{'stabilizing-salve':1,'concentrated-ration':2}],
  c:[{'smoke-bomb':1},{'field-medicine':1}],
};
for(const [id,contents] of Object.entries(cases)) for(const [i,contract] of ['cat','herb'].entries()) {
  test(contract+' study '+id.toUpperCase()+' substitutes one physical find without changing inventory or other rewards',()=>{
    const base=victory(contract), snapshot=structuredClone(base), previous=field(base,contract);
    const result=applyFieldSalvageStudy(base,contract,id), state=field(result,contract), find=state.pendingFinds[0];
    assert.deepEqual(base,snapshot);
    assert.deepEqual(find.items,contents[i]);
    assert.equal(find.id,previous.pendingFinds[0].id);
    assert.equal(find.rarity,previous.pendingFinds[0].rarity);
    assert.equal(find.salvagePlaytest,id.toUpperCase()+' · '+fieldSalvageStudy[id].label);
    assert.equal(state.pendingFinds.length,1);
    assert.equal(state.loot.length,previous.loot.length);
    assert.deepEqual(state.loot[0].items,{});
    assert.deepEqual(state.loot[0].offeredItems,contents[i]);
    assert.deepEqual(state.loot[1],previous.loot[1]);
    assert.deepEqual(state.carriedPacks,previous.carriedPacks);
    assert.deepEqual(state.inventory,previous.inventory);
    assert.deepEqual(result.missions.activeMission.reward,base.missions.activeMission.reward);
    assert.equal(result.ryo,base.ryo);
  });
}

test('the study leaves the control, other drop sources, and a technique-only victory untouched',()=>{
  const control=victory('cat');
  for(const id of [null,'unknown','constructor','__proto__']) assert.equal(applyFieldSalvageStudy(control,'cat',id),control);
  for(const values of [{technique:true,items:{}},{channel:'chest',chestTier:'Gold'},{items:{}}]) {
    const run=victory('cat',values);
    assert.equal(applyFieldSalvageStudy(run,'cat','b'),run);
  }
  assert.equal(applyFieldSalvageStudy(control,'herb','a'),control);
});
