// Controlled availability comparison using the existing production mission flow.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
const temp=fs.mkdtempSync(path.join(os.tmpdir(),'dawn-pivot-'));
try {
 const scenarios=[];
 for(const [id,flags] of [['baseline',[]],['jonin-trained',['--heel-pivot']],['squad-trained',['--squad-pivot']]]){
  const output=path.join(temp,id+'.json');
  const child=spawnSync(process.execPath,['scripts/playtest-five-missions.mjs','--containment','--practice-route','--conserve-chakra',...flags,`--output=${output}`],{encoding:'utf8'});
  assert.equal(child.status,0,child.stderr||child.stdout);
  const data=JSON.parse(fs.readFileSync(output,'utf8'));
  scenarios.push({id,seed:data.seed,fixture:data.fixture||'Default curriculum',pivotReview:data.pivotReview||null,final:data.final,missions:data.reports.map(r=>({mission:r.mission,commands:r.combat.length,winner:r.winner,consumed:r.consumed,shortages:r.packingShortages,pivots:r.combat.filter(c=>c.decision==='Heel Pivot'),outcome:r.report.outcome}))});
 }
 assert.equal(scenarios[1].pivotReview.used,0);
 assert.equal(scenarios[2].pivotReview.used,1);
 for(const s of scenarios){assert.deepEqual(s.final,scenarios[0].final);assert.ok(s.missions[3].commands>=15);assert.equal(s.missions[3].consumed['first-aid-kit'],1);}
 const report={scope:'Three scripted five-mission playthroughs on one selected seed. Baseline versus pre-trained Jonin versus pre-trained squad. Known-move fixture is deliberate, not an earned learning or population balance claim. Production enemies, status rolls, drops, inventory, mission settlement and JSON reloads are unchanged.',finding:'The longer mutant-cat fight offered no recovery use. Nao produced one physical Off-Balance window for a Genin. Jonin-only access could not help; squad access used Heel Pivot once and retained the actor, clock and supplies. All three final economy summaries match. One recovery cannot establish cooldown balance or the value of sixteen Shoulder Check uses/four instruction lessons.',next:'Controlled repeated physical-pressure sparring comparison, with earned learning and repeated recovery opportunities, before changing cooldown or instruction requirements.',scenarios};
 fs.mkdirSync('docs/balance-review-v58',{recursive:true});fs.writeFileSync('docs/balance-review-v58/heel-pivot.json',JSON.stringify(report,null,2)+'\n');
 console.table(scenarios.map(s=>({scenario:s.id,pivots:s.pivotReview?.used||0,commands:s.missions.reduce((n,m)=>n+m.commands,0),aidLeft:s.final.stock['first-aid-kit'],ryo:s.final.ryo})));
} finally {fs.rmSync(temp,{recursive:true,force:true});}
