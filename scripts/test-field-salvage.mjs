import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFileSync} from 'node:fs';
import {fieldSalvageScene,fieldSalvageItemArt} from '../src/fieldSalvage.js';
import {fieldSalvagePreviewSeeds,fieldSalvageVictoryPreview} from '../src/fieldSalvagePreview.js';
import {acceptCat,deployCat,fileCat} from '../src/catMission.js';
import {finishCatPacification} from '../src/catEscalation.js';
import {acceptHerb,deployHerb,actHerb,herbKey,fileHerb} from '../src/herbMission.js';
import {beginPacking,changePacking,packingActors} from '../src/missionPacking.js';
import {carrierLimit,decideFieldFind} from '../src/carriedSupplies.js';
import {routeFieldState as field} from '../src/routeFieldState.js';
import {generateSquad} from '../src/generator.js';
import {ensureIntegratedRun} from '../src/trainingIntegration.js';
import {ensureMissionState} from '../src/missionGeneration.js';
import {DROP_POOLS,rollDrop} from '../src/missionRewards.js';
import {clampSalvageSlide,salvageSwipeTarget} from '../src/fieldSalvageCarouselState.js';

const must=result=>{ assert.ok(result.ok,result.reason); return result.run; };
const reload=value=>JSON.parse(JSON.stringify(value));
const actorId='player-jonin';
function prepared(contract) {
  const seed=fieldSalvagePreviewSeeds[contract],cat=contract==='cat';
  let run=ensureMissionState(ensureIntegratedRun({seed, day:3, ryo:0,squad:generateSquad(seed),
    jonin:{name:'Rin',affinity:'Fire',primary:'Ninjutsu',specialty:'Generalist'},
    fieldInventory:{items:{'chakra-ration':50}}}));
  run=beginPacking(must((cat?acceptCat:acceptHerb)(run)));
  for(const actor of packingActors(run))
    for(let i=0;i<carrierLimit(actor.id);i++) run=must(changePacking(run,actor.id,'chakra-ration',1));
  return must((cat?deployCat:deployHerb)(run,{branching:true}));
}

for(const contract of ['cat','herb']) {
  test(contract+': Field Salvage applies only to the named victory receipt, not a new roll',()=>{
    const before=prepared(contract);
    const run=reload(fieldSalvageVictoryPreview(before,contract));
    const active=run.missions.activeMission, find=field(run).pendingFinds[0], cat=contract==='cat';
    const scene=fieldSalvageScene(active,find);
    assert.equal(scene.source,cat?'Containment site':'Silverleaf clearing');
    assert.equal(scene.next,cat?'Secure transport':'Return to the harvest');
    assert.deepEqual(find,rollDrop(active.id,cat?'mutant-cat':'nao-victory','victory',{catBoss:cat}));
    assert.deepEqual(find.items,cat?{'first-aid-kit':1}:{'stabilizing-salve':1});
    for(const other of [null,{...find,technique:true},{...find,chestTier:'Gold'},{...find,channel:'field'},{...find,id:find.id+'-other'}])
      assert.equal(fieldSalvageScene(active,other),null);
    for(const other of [{...active,status:'accepted'},{...active,encounterState:{status:'defeat'}},{...active,encounterState:{status:'victory',spec:{id:'other'}}}])
      assert.equal(fieldSalvageScene(other,find),null);
  });
  test(contract+': a full-pack swap or leave resumes the objective and files one receipt',()=>{
    const open=reload(fieldSalvageVictoryPreview(prepared(contract),contract)),cat=contract==='cat';
    const id=field(open).pendingFinds[0].id,nextStage=cat?'pacify':'harvest';
    const collect={findId:id,mode:'collect',actorId};
    assert.equal(decideFieldFind(open,collect).ok,false);
    const packed=must(decideFieldFind(open,{...collect,discard:{'chakra-ration':1}}));
    const left=must(decideFieldFind(open,{findId:id,mode:'leave'}));
    const resume=run=>{
      if(cat)return must(finishCatPacification(run));
      const identify=field(run).identified?run:must(actHerb(run,'chart',null,herbKey(field(run))));
      return must(actHerb(identify,'pluck',null,herbKey(field(identify))));
    };
    const file=cat?fileCat:fileHerb;
    for(const [run,status] of [[packed,'collected'],[left,'left']]){
      assert.equal(field(run).stage,nextStage);
      assert.equal(field(run).pendingFinds.length,0);
      assert.equal(decideFieldFind(reload(run),collect).ok,false);
      const filed=must(file(resume(reload(run))));
      assert.equal(file(filed).ok,false);
      assert.equal(filed.lastMissionReport.outcome,'Success');
      const loot=filed.lastMissionReport.loot.filter(drop=>drop.id===id);
      assert.equal(loot.length,1);
      assert.equal(loot[0].status,status);
      assert.deepEqual(loot[0].items,status==='collected'?field(open).pendingFinds[0].items:{});
      assert.deepEqual(loot[0].discarded,status==='collected'?{'chakra-ration':1}:{});
    }
  });
}
test('the artwork is a separate WebP, and the alternate look is only a preview option',()=>{
  for(const name of ['cat-containment-site','nao-silverleaf-clearing']) {
    const art=readFileSync(new URL('../public/images/field-salvage/'+name+'.webp',import.meta.url));
    assert.equal(art.toString('ascii',8,12),'WEBP');
  }
  const preview=readFileSync(new URL('../src/MissionPreparationPreview.jsx',import.meta.url),'utf8');
  const board=readFileSync(new URL('../src/MissionBoard.jsx',import.meta.url),'utf8');
  assert.match(preview,/classicSalvage=\{params\.get\('salvage'\) === 'classic'\}/);
  assert.match(board,/!classicSalvage && fieldSalvageScene\(active,pendingFind\)/);
});

test('containment keeps the moonlit lane and uses the resting cat, empty carrier and concept kit',()=>{
  const scene=contract=>{
    const run=fieldSalvageVictoryPreview(prepared(contract),contract);
    return fieldSalvageScene(run.missions.activeMission,field(run).pendingFinds[0]);
  };
  const cat=scene('cat'),herb=scene('herb');
  assert.equal(cat.backdrop,'/images/missions/lantern-trail/containment-yard-cel.webp');
  assert.equal(cat.subject,'/images/field-salvage/cel/calico-resting.webp');
  assert.equal(cat.support,'/images/field-salvage/cel/reinforced-carrier-open.webp');
  assert.equal(fieldSalvageItemArt(cat,'first-aid-kit'),'/images/field-salvage/cel/first-aid-kit-ledger.webp');
  assert.equal(herb.backdrop,'/images/field-salvage/nao-silverleaf-clearing.webp');
  assert.equal(herb.subject,undefined);
  assert.equal(fieldSalvageItemArt(cat,'not-a-victory-item'),null);
  const paths=new Set([cat.support,cat.subject]);
  for(const [id] of Object.values(DROP_POOLS).flat()){
    assert.equal(fieldSalvageItemArt(herb,id),null);
    paths.add(fieldSalvageItemArt(cat,id));
  }
  assert.equal(paths.size,12);
  for(const path of paths){
    assert.ok(path?.endsWith('.webp'));
    const art=readFileSync(new URL('../public'+path,import.meta.url));
    assert.equal(art.toString('ascii',8,16),'WEBPVP8X');
    assert.ok(art[20]&0x10,path+' should have real transparency');
  }
});

test('the containment concept ornaments are separate alpha artwork with no baked controls',()=>{
  const css=readFileSync(new URL('../src/field-salvage-concept.css',import.meta.url),'utf8');
  const assets=[...css.matchAll(/url\('\/images\/field-salvage\/ornaments\/([^']+)'\)/g)].map(m=>m[1]);
  assert.equal(new Set(assets).size,7);
  for(const file of assets){
    const art=readFileSync(new URL('../public/images/field-salvage/ornaments/'+file,import.meta.url));
    assert.equal(art.toString('ascii',8,16),'WEBPVP8X');
    assert.ok(art[20]&0x10,file+' should have real transparency');
  }
});

test('salvage drags move one find, stop at ends, and ignore taps and vertical motion',()=>{
  const swipe=(index,dx,dy=0,width=400)=>salvageSwipeTarget(index,3,{dx,dy,width});
  assert.deepEqual([swipe(0,-69),swipe(1,71),swipe(2,-500),swipe(0,500)],[1,0,2,0]);
  assert.deepEqual([swipe(1,0),swipe(1,31),swipe(1,-56,60),swipe(1,56,56)],[1,1,1,1]);
  assert.deepEqual([swipe(0,-29,2,200),swipe(0,-57,2,900),swipe(0,-600)],[1,0,1]);
  assert.equal(clampSalvageSlide(8,3),2);
  assert.equal(clampSalvageSlide(-1,3),0);
});

for(const contract of ['cat','herb']) {
  test(contract+': the disposable three-find preview packs the whole bundle as one receipt',()=>{
    const before=prepared(contract);
    const standard=fieldSalvageVictoryPreview(before,contract);
    const sample=reload(fieldSalvageVictoryPreview(before,contract,{bundle:true}));
    const original=field(standard).pendingFinds[0];
    const bundle=field(sample).pendingFinds[0];
    assert.deepEqual(original,rollDrop(original.missionId,contract==='cat'?'mutant-cat':'nao-victory','victory',{catBoss:contract==='cat'}));
    assert.deepEqual(bundle.items,{...original.items,'field-medicine':1,'concentrated-ration':2});
    assert.equal(bundle.id,original.id);
    const chosen={findId:bundle.id,mode:'collect',actorId};
    assert.equal(decideFieldFind(sample,chosen).ok,false);
    const packed=must(decideFieldFind(sample,{...chosen,discard:{'chakra-ration':4}}));
    const receipt=field(packed).loot.find(loot=>loot.id===bundle.id);
    assert.deepEqual(receipt.items,bundle.items);
    assert.deepEqual(receipt.discarded,{'chakra-ration':4});
    const left=must(decideFieldFind(sample,{findId:bundle.id,mode:'leave'}));
    assert.deepEqual(field(left).loot.find(loot=>loot.id===bundle.id).items,{});
    for(const run of [packed,left]) {
      assert.equal(field(run).stage,contract==='cat'?'pacify':'harvest');
      assert.equal(field(run).pendingFinds.length,0);
    }
  });
}
