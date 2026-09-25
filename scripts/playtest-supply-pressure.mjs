// Paired route/combat policies through the production five-mission flow.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
const temp=fs.mkdtempSync(path.join(os.tmpdir(),'dawn-supply-review-'));
const scenarios=[];
// v64–v67 add study guidance to existing move descriptions. Preserve strict
// comparison of every other field, including uses, learned moves and resources.
// v73 changes these exact explanations only; retain every mechanical field.
const revisedIllusionCopy=[
  [
    "Misdirect one hearing enemy with a false sound. No damage; after delivery, a separate Resolve/Perception contest can lower attack accuracy by 15 points for two target turns. Repeat exposure adds up to 30 points of resistance. Genjutsu Release counters it; Clear Sight cannot.",
    "Misdirect one enemy with a false sound. No damage; a resisted illusion lowers attack accuracy by 15 percentage points for two target turns. Repeat exposure improves resistance. Genjutsu Release counters it."
  ],
  [
    "Show one seeing enemy a false opening. No damage; after delivery, a separate Resolve/Perception contest can cause Off-Balance. The next landed damaging physical hit exploits it; utility throws leave it intact. May interrupt a forming jutsu through a separate contest. Expires after one target turn. Repeat exposure adds up to 30 points of resistance. Release removes it; medical cures cannot undo it or a completed interruption.",
    "Show one enemy a false opening. No damage; a resisted Off-Balance illusion strengthens the next physical follow-up and can interrupt a forming jutsu. Expires after one target turn or when exploited. Release can remove it, but cannot undo an interruption."
  ],
  [
    "Choose one seeing enemy observer. After delivery, a separate Resolve/Perception contest can make their next direct attack against you lose 20 accuracy points. The illusion then ends even on a miss. Other targets and area attacks are unaffected. Expires after two observer turns; Genjutsu Release removes it. Repeat exposure adds up to 30 points of resistance. Aim penalties use the strongest applicable value, never their sum.",
    "Choose one enemy observer. If the illusion takes hold, their next direct attack against you loses 20 percentage points of accuracy. The illusion then ends even on a miss. Other targets and area attacks are unaffected. Expires after two observer turns; Genjutsu Release removes it."
  ]
];
const previousIllusionCopy=text=>revisedIllusionCopy.reduce((value,[current,previous])=>value.replace(current,previous),text);
const comparableHistory=value=>JSON.parse(JSON.stringify(value,(key,value)=>key==='description'&&typeof value==='string'?previousIllusionCopy(value).replace(/ Beginner study: every four recorded uses gives 25 learning toward the first eligible unlearned lesson, in order: (Wrist Tap(?:, Low Feint)?|Braced Thrust|Kindling Touch|Spark Flinch|Firm Grip|Prepared Draw|Double Needle|Rallying Signal(?:, Covering Retreat)?|Call the Opening|Low Berm)\. 100 learning unlocks use, not mastery\.$/,'').replace('in order: Chakra Padding, Genjutsu Release, Anchored Step.','in order: Chakra Padding, Genjutsu Release.').replace('in order: Genjutsu Release, Swaying Floor.','in order: Genjutsu Release.').replace('in order: Minor Veil, Heavy Sleeves.','in order: Minor Veil.').replace('in order: Cinder Flick, Soot Wisp.','in order: Cinder Flick.').replace('in order: Water Splash, Ankle Wash.','in order: Water Splash.').replace('in order: Shoulder Check, Quiet Footfall.','in order: Shoulder Check.').replace('in order: Fan the Embers, Crosswind Nudge, Clearing Gust.','in order: Fan the Embers.').replace('in order: Fan the Embers, Crosswind Nudge.','in order: Fan the Embers.'):value));
try {
 for(const containment of [false,true])for(const practice of [false,true])for(const conserve of [false,true]){
  const id=`${containment?'containment':'ordinary'}-${practice?'practice':'loot'}-${conserve?'conserve':'damage'}`;
  const output=path.join(temp,id+'.json');
  const args=['scripts/playtest-five-missions.mjs',`--output=${output}`,...(containment?['--containment']:[]),...(practice?['--practice-route']:[]),...(conserve?['--conserve-chakra']:[])];
  const child=spawnSync(process.execPath,args,{encoding:'utf8'});assert.equal(child.status,0,child.stderr||child.stdout);
  const data=JSON.parse(fs.readFileSync(output,'utf8'));
  if(!containment&&!practice&&!conserve){
   const baseline=JSON.parse(fs.readFileSync('docs/visual-review-v55/five-missions.json','utf8'));
   assert.deepEqual(data.final,baseline.final,'original final save remains identical');
   assert.deepEqual(comparableHistory(data.reports.map(({consumed,...r})=>r)),comparableHistory(baseline.reports.map(({consumed,...r})=>r)),'original mission sequence remains identical apart from reviewed command descriptions and study guidance');
  }
  const consumed={};for(const row of data.reports)for(const[id,n]of Object.entries(row.consumed))consumed[id]=(consumed[id]||0)+n;
  assert.equal(data.reports.reduce((n,r)=>n+r.learningCost+r.preparationCost,0),55);
  assert.equal(consumed['herbal-pouch'],1);
  assert.equal(data.final.learning['Herbal Irritant'],100);
  scenarios.push({id,seed:data.seed,routePolicy:data.routePolicy,combatPolicy:data.combatPolicy,consumed,final:data.final,missions:data.reports.map(r=>({mission:r.mission,kind:r.kind,outcome:r.report.outcome,combatCommands:r.combat.length,winner:r.winner,consumed:r.consumed,stockBefore:r.stockBefore,stockAfter:r.stockAfter,packed:r.packed,shortages:r.packingShortages,opened:r.opened,locked:r.locked,keysFound:r.keysFound,keysAfter:r.keysAfter,learningCost:r.learningCost,preparationCost:r.preparationCost,ryo:r.ryoAfter,nodes:r.nodes,finds:r.finds}))});
 }
 const stress=scenarios.find(s=>s.id==='containment-practice-conserve');
 assert.ok(stress.missions[3].combatCommands>=15,'authored longer encounter exercised');
 assert.ok(stress.consumed['first-aid-kit']>=1,'real recovery spending exercised');
 assert.equal(stress.missions[3].stockBefore['first-aid-kit']-stress.missions[3].stockAfter['first-aid-kit'],stress.missions[3].consumed['first-aid-kit'],'spent kit remains spent at mission settlement');
 assert.deepEqual(stress.missions[4].stockBefore,stress.missions[3].stockAfter,'next mission keeps settled stock');
 const report={scope:'Eight paired five-mission production-API playthroughs on two selected seeds, not a population estimate or manual browser play. Each scenario starts a separate default save; each of its five missions continues that save.',selection:'Original v55 seed plus a seed naturally producing a mutant-cat encounter on mission 4. No injected enemies, damage, keys or loot. Same seed within each four-policy comparison. Drops remain deterministic; route and combat choices can change subsequent state and random draws.',policies:'Loot prefers chests/keys/supplies; practice prefers hand signs/rest. Damage chooses the highest preview damage; conserve prefers available zero-chakra attacks without projectile costs. Both heal below 65% HP, ration below 35% chakra, study after missions 1–4 and prepare one pouch before mission 5. No forced waiting to manufacture item demand.',checks:['original v55 mission history and final save unchanged','40 complete twelve-stage routes','production combat and once-only growth settlement','item spent once at command, retained through combat reload and mission settlement','next-mission stock continuity','55 ryō paid per scenario and one pouch consumed','real First Aid Kit use in longer authored encounter'],scenarios};
 fs.mkdirSync('docs/balance-review-v56',{recursive:true});fs.writeFileSync('docs/balance-review-v56/comparison.json',JSON.stringify(report,null,2)+'\n');
 console.table(scenarios.map(s=>({scenario:s.id,commands:s.missions.reduce((n,r)=>n+r.combatCommands,0),aidSpent:s.consumed['first-aid-kit']||0,rationsSpent:s.consumed['chakra-ration']||0,aidLeft:s.final.stock['first-aid-kit'],opened:s.missions.flatMap(r=>r.opened).length,locked:s.missions.flatMap(r=>r.locked).length,ryo:s.final.ryo})));
} finally {fs.rmSync(temp,{recursive:true,force:true});}

