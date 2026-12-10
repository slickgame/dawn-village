import {readFileSync} from 'node:fs';
const args=process.argv.slice(2);
const legacyHelpTitle=args.includes('--legacy-help-title');
const data=JSON.parse(readFileSync(args.find(arg=>arg!=='--legacy-help-title') ?? 0,'utf8'));
const med=a=>a.length?(a=a.toSorted((a,b)=>a-b),a.length%2?a[Math.floor(a.length/2)]:(a[a.length/2-1]+a[a.length/2])/2):null;
const mean=a=>a.length?Number((a.reduce((s,n)=>s+n,0)/a.length).toFixed(2)):null;
const tally=(lst)=>Object.fromEntries(Object.entries(lst.reduce((acc,k)=>(acc[k]=(acc[k]??0)+1,acc),{})).sort(([a],[b])=>a.localeCompare(b)));
const lives=a=>a.tape.filter(r=>r.moment);
const unique=a=>new Set(a);
const kinds=['ambition','banter','contest','credit','reconciliation','handoff','help','disagreement'];
const grounded=['ambition','banter','contest','credit','reconciliation','handoff'];
const generic=['help','disagreement'];
const mentor=m=>m.pair?.includes('player-jonin');
// The pre-variety build used "A Hand Without Asking" for both story kinds.
// Pass --legacy-help-title when summarizing a tape from that build.
const titleKey=moment=>legacyHelpTitle&&moment.moment==='help'?'handoff':moment.moment;
function summarize(rows){
 const alive=rows.map(lives), moments=alive.flat();
 const callbacks=rows.filter(p=>p.source&&p.source.response);
 const noCallbacks=rows.filter(p=>p.source&&!p.source.response);
 const allSources=rows.filter(p=>p.source);
 const first=rows.map(p=>lives(p)[0]?.stage).filter(Number.isFinite);
 const firstGrounded=rows.map(p=>lives(p).find(r=>grounded.includes(r.moment))?.stage).filter(Number.isFinite);
 const ready=rows.flatMap(p=>p.tape.filter(r=>r.readyCallback));
 const readyPack=rows.flatMap(p=>p.tape.filter(r=>r.readyHandoff));
 const rehearsals=rows.flatMap(p=>p.tape.filter(r=>r.action?.mode==='trail-knots'));
 const notes=rows.flatMap(p=>p.tape.flatMap(r=>r.fieldCredit?[r.fieldCredit]:[]));
 const nearby=rows.filter(p=>p.tape.some((r,i)=>i&&r.moment&&p.tape[i-1].moment));
 const repeat=rows.filter(p=>lives(p).some((r,i,a)=>i&&generic.includes(r.moment)&&a.slice(0,i).some(earlier=>earlier.moment===r.moment)));
 const duplicate=rows.filter(p=>lives(p).some((r,i,a)=>i&&a.slice(0,i).some(earlier=>earlier.text===r.text)));
 const repeatedTitles=rows.filter(p=>lives(p).some((r,i,a)=>i&&a.slice(0,i).some(earlier=>titleKey(earlier)===titleKey(r))));
 const bothHelpKinds=rows.filter(p=>['help','handoff'].every(kind=>lives(p).some(r=>r.moment===kind)));
 const ambitionCounts=alive.map(a=>a.filter(r=>r.moment==='ambition').length);
 const ambitionQuote=r=>r.text?.match(/“([^”]+)”/)?.[1]?.trim().toLowerCase();
 const repeatedAmbitions=rows.filter(p=>{const g=lives(p).filter(r=>r.moment==='ambition');return g.some((r,i)=>i&&ambitionQuote(r)&&g.slice(0,i).some(q=>ambitionQuote(q)===ambitionQuote(r)));});
 const rounds = Object.fromEntries([1,2].map(n=>[n,tally(rows.filter(r=>r.round===n).flatMap(lives).map(r=>r.moment))]));
 return {
  patrols:rows.length,totalScenes:moments.length,outcomes:tally(rows.map(p=>p.report)),
  meanMinutes:mean(rows.map(x=>x.minutes)),
  anyMapRelationship:rows.filter(p=>p.anyPathByType).length, anyMapRestFollowedByRelationship:rows.filter(p=>p.anyStructuralCallback).length,
  actualReachableRelationship:rows.filter(p=>p.tape.some(r=>r.reachable.includes('relationship'))).length,
  actuallyOpenedRelationship:alive.filter(a=>a.length).length, twoOrMore:alive.filter(a=>a.length>=2).length,
  firstSceneMedianStage:med(first), firstGroundedMedianStage:med(firstGrounded), meanScenes:mean(alive.map(a=>a.length)),
  momentCounts:tally(moments.map(r=>r.moment)), patrolCounts:Object.fromEntries(kinds.map(k=>[k,alive.filter(a=>a.some(r=>r.moment===k)).length])),
  rounds,
  firstGrounded:tally(alive.map(a=>a.find(r=>grounded.includes(r.moment))?.moment??'none')),
  allGrounded:alive.filter(a=>a.some(r=>grounded.includes(r.moment))).length,
  repeatGenericKind:repeat.length, repeatExactText:duplicate.length, repeatedTitles:repeatedTitles.length, bothHelpKinds:bothHelpKinds.length,
  maxAmbitionsInPatrol:Math.max(0,...ambitionCounts), repeatedAmbitionPatrols:ambitionCounts.filter(n=>n>1).length,
  repeatedAmbitionQuotes:repeatedAmbitions.length, repeatedAmbitionExamples:repeatedAmbitions.slice(0,4).map(p=>({seed:p.seed,route:p.kind,scenes:lives(p).filter(r=>r.moment==='ambition').map(r=>({stage:r.stage,text:r.text}))})), adjacentScenePatrols:nearby.length,
  sources:allSources.length, sourceMedianStage:med(allSources.map(r=>r.source.stage)), paidOff:callbacks.length,
  callbackMedianStage:med(callbacks.map(p=>lives(p).find(r=>r.moment==='banter').stage)),
  medianDelay:med(callbacks.map(p=>lives(p).find(r=>r.moment==='banter').stage-p.source.stage)),
  sourceWithoutPayoff:{
   noConnectedFutureMoment:noCallbacks.filter(p=>!p.callbackBranchOpen).length,
   choseNoLaterMoment:noCallbacks.filter(p=>p.callbackBranchOpen&&!lives(p).some(r=>r.stage>p.source.stage)).length,
   eligibleButOtherStoryWon:noCallbacks.filter(p=>p.tape.some(r=>r.readyCallback&&r.moment!=='banter')).length
  },
  readyCallbackSlots:tally(ready.map(r=>r.moment??'adapted')), readyPackSlots:tally(readyPack.map(r=>r.moment??'adapted')),
  rehearsals:rehearsals.length, jointNotes:notes.length, creditDisputes:notes.filter(n=>n.creditedIds.length===1).length,
  mentorCallbacks:moments.filter(r=>r.moment==='banter'&&mentor(r)).length,
  mentorHandoffs:moments.filter(r=>r.moment==='handoff'&&mentor(r)).length,
  responseCounts:tally(moments.map(r=>r.action?.mode))
 };
}
const stats={overall:summarize(data),byPolicy:{},byKindPolicy:{},firstPatrolByKindPolicy:{},byRound:{},handoffGroups:{},creditGroups:{}};
for(const p of unique(data.map(r=>r.policy))){
 stats.byPolicy[p]=summarize(data.filter(r=>r.policy===p));
 for(const k of ['cat','herb']){
  const subset=data.filter(r=>r.policy===p&&r.kind===k);
  stats.byKindPolicy[p+'-'+k]=summarize(subset);
  stats.firstPatrolByKindPolicy[p+'-'+k]=summarize(subset.filter(r=>r.round===1));
 }
}
for(const round of [1,2]) stats.byRound[round]=summarize(data.filter(r=>r.round===round));
for(const group of unique(data.map(r=>r.group))){
 const rows=data.filter(r=>r.group===group);
 stats.handoffGroups[group]={patrols:rows.length,opened:rows.filter(r=>lives(r).some(r=>r.moment==='handoff')).length,
  ready:rows.filter(r=>r.tape.some(r=>r.readyHandoff)).length};
}
for(const group of [true,false]){
 const rows=data.filter(r=>r.delegates===group), notes=rows.flatMap(p=>p.tape.flatMap(r=>r.fieldCredit?[r.fieldCredit]:[]));
 stats.creditGroups[group]={patrols:rows.length,opened:rows.filter(r=>lives(r).some(r=>r.moment==='credit')).length,notes:notes.length,disputed:notes.filter(n=>n.creditedIds.length===1).length};
}
process.stdout.write(JSON.stringify(stats,null,2)+'\n');
