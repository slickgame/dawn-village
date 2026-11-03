import {comboPairKey,comboTeamKey} from './firestormReservation.js';
const has=(a,label)=>(a.known||[]).includes(label);
export function firestormTrainingPairs(run){
 const members=[{id:'player-jonin',known:run.jonin?.knownTechniques||[]},...(run.squad||[]).filter(s=>!s.hospitalized&&!s.dead&&Number(s.development?.fatigue||0)<85).map(s=>({id:s.id,known:s.visible?.techniques||[]}))];
 return members.flatMap(a=>members.filter(b=>a.id!==b.id&&has(a,'Fire Wall')&&has(b,'Vacuum Pull')).map(b=>[a.id,b.id]));
}
const seeded=text=>{let n=2166136261;for(const c of text)n=Math.imul(n^c.charCodeAt(0),16777619);return (n>>>0)/4294967296;};
export function trainFirestormDay(run,day,roll=null){
 const pairs=firestormTrainingPairs(run),token=String(day);
 if(run.firestormTrainingReceipts?.[token])return run;
 const next={...run,comboKnowledge:structuredClone(run.comboKnowledge||{}),pairChemistry:{...run.pairChemistry},firestormTrainingReceipts:{...run.firestormTrainingReceipts,[token]:true}};
 const notes=[];const seen=new Set();
 for(const [a,b]of pairs){const pair=comboPairKey(a,b),key=comboTeamKey(a,b);if(seen.has(key))continue;seen.add(key);
  const chemistry=Math.min(100,Number(next.pairChemistry[pair]||0)+3);next.pairChemistry[pair]=chemistry;
  const old=next.comboKnowledge[key];
  if(old?.learned){next.comboKnowledge[key]={...old,drill:Math.min(100,Number(old.drill||0)+5)};notes.push(`${a} + ${b}: Firestorm Drill ${next.comboKnowledge[key].drill}, Chemistry ${chemistry}.`);}
  else if(chemistry>=35&&(roll?roll():seeded(`${run.seed}|firestorm|${day}|${key}`))<.1){next.comboKnowledge[key]={learned:true,drill:0,learnedDay:day,route:'training-breakthrough'};notes.push(`${a} + ${b}: Firestorm breakthrough! Dedicated drills now build reliability.`);}
  else notes.push(`${a} + ${b}: elemental combination practice, Chemistry ${chemistry}; recipe not yet discovered.`);
 }
 next.firestormTrainingNote=notes.join(' ')||'No rested pair knows both required components; no Firestorm gains.';
 return next;
}
