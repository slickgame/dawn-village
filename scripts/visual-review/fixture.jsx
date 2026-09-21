import React,{useState} from 'react';import{createRoot}from'react-dom/client';import MissionRoute from '../../src/MissionRoute.jsx';import {generateSquad} from '../../src/generator.js';import{ensureIntegratedRun}from'../../src/trainingIntegration.js';import{ensureMissionState}from'../../src/missionGeneration.js';import{acceptCat,deployCat}from'../../src/catMission.js';import{ensurePrototypeVisuals}from'../../src/geninAssets.js';import{enterRouteNode}from'../../src/missionRoute.js';
const params=new URLSearchParams(location.search),event=params.get('event')||'hands',seed=params.get('seed')||'route33';
const base=ensureIntegratedRun({seed,day:1,ryo:0,jonin:{name:'Sensei',affinity:'Water',primary:'Ninjutsu',secondary:'Taijutsu'},squad:generateSquad(seed)});
let initial=deployCat(acceptCat(ensureMissionState(ensurePrototypeVisuals(base))).run,{branching:true}).run;
initial.missions.activeMission.cat.routeMap.nodes[0].event=event;
if(params.get('element'))initial.jonin.affinity=params.get('element');
// Explicit instruction fixtures; these adjustments never run in the game entry.
if(event==='teach'){
 initial.jonin.knownTechniques=['Water Bullet'];
 initial.squad.forEach((s,i)=>{s.hidden.affinity=i===1?'Water':'Fire';s.visible.techniques=i===0?['Ember Shot']:[];s.development.techniquePracticeXp=i===0?{'Ember Shot':1000}:{};initial.missions.activeMission.cat.actors.find(a=>a.id===s.id).stats.Control=50;});
 if(params.get('lesson')==='known')initial.squad[1].visible.techniques=['Water Bullet'];
 if(params.get('lesson')==='complete')initial.squad[1].development.techniqueProgress={'Water Bullet':95};
}
if(params.has('breakthrough'))for(const s of initial.squad){s.visible.techniques=[];s.development.techniqueUsage={'Straight Punch':20};s.hidden.disciplineAptitudes.Taijutsu=60;initial.missions.activeMission.cat.actors.find(a=>a.id===s.id).techniques=['Straight Punch'];}
initial=enterRouteNode(initial,'1:0').run;
if(params.has('roster')){for(let i=0;i<12;i++){const s=structuredClone(initial.squad[i%3]),a=structuredClone(initial.missions.activeMission.cat.actors[i%3]);s.id='extra'+i;s.name='Reserve '+i;a.id=s.id;a.name=s.name;initial.squad.push(s);initial.missions.activeMission.cat.actors.push(a);}}
function App(){const[r,set]=useState(()=>{try{return JSON.parse(sessionStorage.getItem(location.search))||initial}catch{return initial}});window.routeState=r;return <MissionRoute run={r} onChange={x=>{sessionStorage.setItem(location.search,JSON.stringify(x));set(x)}} onClose={()=>{}}/>}createRoot(document.getElementById('root')).render(<App/>);
