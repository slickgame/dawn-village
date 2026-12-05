import assert from 'node:assert/strict';
import {test} from 'node:test';
import {missionDebriefFinds,missionDebriefVitals,usesMissionDebriefLedger,missionLedgerPortrait,missionLedgerRosterOrder} from '../src/missionDebriefLedger.js';

test('the ledger replaces early D-rank reports and leaves authored finales and other reports intact',()=>{
  for(const engine of ['cat-v18','herb-v28']){
    assert.equal(usesMissionDebriefLedger({engine,routeMap:{visited:['1:0','4:1']}}),true);
    assert.equal(usesMissionDebriefLedger({engine,routeMap:{visited:['1:0','12:0']}}),false);
    assert.equal(usesMissionDebriefLedger({engine}),false);
  }
  assert.equal(usesMissionDebriefLedger({engine:'relay-v15',routeMap:{visited:[]}}),false);
});

test('finds are per carried item and use the Armory total rather than historical gear or offers',()=>{
  const report={loot:[
    {id:'chest',channel:'chest',status:'collected',items:{'field-medicine':2},
      equipment:{'calico-scout-hood':1,'weatherproof-cloak':1},
      leftItems:{'concentrated-ration':1},
      carriers:[{name:'Yuzu Kaji',items:{'field-medicine':1}},{name:'Sumi Aven',items:{'field-medicine':1}}]},
    {id:'left',status:'left',items:{'chakra-ration':1}},
    {id:'none',rarity:'None',items:{'chakra-ration':1}},
    {id:'pending',status:'pending',items:{'chakra-ration':1}},
  ],returnedEquipment:{'calico-scout-hood':1}};
  const cards=missionDebriefFinds(report);
  assert.deepEqual(cards.map(c=>[c.id,c.count,c.detail]),[
    ['calico-scout-hood',1,'For Dawn Armory on filing'],
    ['field-medicine',1,'Chest find · Yuzu Kaji'],['field-medicine',1,'Chest find · Sumi Aven'],
  ]);
  assert.equal(new Set(cards.map(c=>c.key)).size,3);
  assert.equal(missionDebriefFinds({...report,finalized:true})[0].detail,'Added to Dawn Armory');
});

test('keys, insight and recovered scrolls are represented once, even without equipment',()=>{
  const cards=missionDebriefFinds({loot:[{id:'key',keys:{Gold:1},channel:'key'},
    {id:'boss',technique:true,label:'Mutant Cat Form insight',channel:'victory'}],
    foundScrolls:[{title:'A torn scroll'}]});
  assert.deepEqual(cards.map(c=>c.kind),['key','insight','scroll']);
  assert.equal(cards[0].id,'Gold');
  assert.deepEqual(missionDebriefFinds({loot:[]}),[]);
});

test('HP reports use actual values and distinguish KO, low, and unrecorded HP',()=>{
  assert.deepEqual(missionDebriefVitals({hp:0,maxHp:50}),{hp:0,maxHp:50,ratio:0,tone:'ko'});
  assert.deepEqual(missionDebriefVitals({hp:20,maxHp:100}),{hp:20,maxHp:100,ratio:.2,tone:'low'});
  assert.deepEqual(missionDebriefVitals({hp:160,maxHp:100}),{hp:160,maxHp:100,ratio:1,tone:'stable'});
  assert.deepEqual(missionDebriefVitals({}),{hp:null,maxHp:null,ratio:null,tone:'stable'});
});

test('concept portraits never replace wound, low HP, KO, or custom-character art',()=>{
  const normal={appearance:'akira',name:'Akira Ibara',hp:80,maxHp:100};
  assert.equal(missionLedgerPortrait(normal), 'ledger-akira.webp');
  for(const badge of ['Knocked out','Hospitalized','Battle wound'])assert.equal(missionLedgerPortrait(normal,badge),null);
  assert.equal(missionLedgerPortrait({...normal,hp:12}),null);
  assert.equal(missionLedgerPortrait({...normal,hp:0}),null);
  assert.equal(missionLedgerPortrait({...normal,name:'Different shinobi'}),null);
});

test('the concept order only applies to its four actual roster members',()=>{
  const sample=[{appearance:'sumi',name:'Sumi Aven'},{appearance:'akira',name:'Akira Ibara'},
    {appearance:'rin',name:'Rin'},{appearance:'yuzu',name:'Yuzu Kaji'}];
  assert.deepEqual(missionLedgerRosterOrder(sample).map(x=>x.appearance),['akira','yuzu','sumi','rin']);
  const custom=[...sample.slice(0,2),{appearance:'rin',name:'Custom Jōnin'},sample[3]];
  assert.equal(missionLedgerRosterOrder(custom),custom);
});
