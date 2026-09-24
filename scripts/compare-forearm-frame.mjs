// Proposal arithmetic only: Forearm Frame is not a playable technique.
// Inputs are landed damage before Guard/Frame, during one proposed Frame window.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {guardDamage} from '../src/academyDefenses.js';
import {defenseFactor,applyCondition} from '../src/combatConditions.js';
import {TECHNIQUE_LIBRARY as T} from '../src/techniques.js';
const frameFactor=defenseFactor(applyCondition({},'defense-up'));
assert.equal(frameFactor,.85);
function compare(name,hits,trainingReduction=0){
 let armed=true,guard=0,frame=0,baseline=0;
 for(const {damage,contact=true,action=T['Straight Punch']} of hits){
  baseline+=damage;
  const reduced=guardDamage({guarding:armed,guardSource:'guard',training:{guardReduction:trainingReduction}},action,damage);
  guard+=Math.round(reduced);
  if(reduced>0)armed=false;
  frame+=Math.round(damage*(contact?frameFactor:1));
 }
 return {name,hits:hits.map(h=>({damage:h.damage,contact:h.contact!==false,action:(h.action||T['Straight Punch']).id})),trainingReduction,baseline,guardDamage:guard,proposedFrameDamage:frame,guardHpSaved:baseline-guard,frameHpSaved:baseline-frame,lowerDamage:guard<frame?'Guard':frame<guard?'Frame':'tie'};
}
const rows=[];
for(const damage of [10,20,40])for(let count=1;count<=6;count++)rows.push(compare(`${count} equal contact hits at ${damage}`,Array.from({length:count},()=>({damage}))));
rows.push(compare('small opener, two heavy contacts',[{damage:4},{damage:40},{damage:40}]));
rows.push(compare('heavy opener, two small contacts',[{damage:40},{damage:4},{damage:4}]));
rows.push(compare('projectile then two contacts',[{damage:20,contact:false},{damage:20},{damage:20}]));
rows.push(compare('three ranged hits',Array.from({length:3},()=>({damage:20,contact:false}))));
rows.push(compare('miss then three contacts',[{damage:0},...Array.from({length:3},()=>({damage:20}))]));
rows.push(compare('trained Guard, four contacts',Array.from({length:4},()=>({damage:20})),.1));
rows.push(compare('Guard Break then contact',[{damage:20,action:T['Guard Break']},{damage:20}]));
assert.equal(rows.find(r=>r.name==='3 equal contact hits at 20').lowerDamage,'Guard');
assert.equal(rows.find(r=>r.name==='4 equal contact hits at 20').lowerDamage,'Frame');
assert.equal(rows.find(r=>r.name==='small opener, two heavy contacts').lowerDamage,'Frame');
assert.equal(rows.find(r=>r.name==='heavy opener, two small contacts').lowerDamage,'Guard');
assert.equal(rows.find(r=>r.name==='three ranged hits').frameHpSaved,0);
assert.equal(rows.find(r=>r.name==='miss then three contacts').guardHpSaved,10);
const report={scope:'Analytical proposal screen; not a battle simulation, encounter-frequency estimate or implemented move.',frameReduction:1-frameFactor,assumptions:['One action spent on either preparation; zero chakra cost.','Ordinary Guard restores up to 3 chakra; this HP-only comparison does not price that benefit.','Frame assumed active for the entire listed window, contact-only, no stacking, no other conditions.','Guard uses the production mitigation helper; consumption and per-hit rounding are modeled from combatBase.','Guard Break bypasses ordinary Guard. Whether it should also counter Frame remains a design question.','Cooldown, learning effort, target selection and own-turn expiry are not simulated.'],rows};
fs.mkdirSync('docs/balance-review-v62',{recursive:true});
fs.writeFileSync('docs/balance-review-v62/forearm-frame.json',JSON.stringify(report,null,2)+'\n');
console.log(`${rows.length} proposal scenarios checked; Forearm Frame remains deferred.`);
