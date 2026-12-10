import {repeatContractId,grantFieldDrop,settleMissionRewards} from './missionRewards.js';
import {createCombat} from './combatTimeline.js';
import {skillProfile,resolveCheck,checkPreview,addPractice} from './fieldChecks.js';
import { missionDepartureReason, missionFieldAllies } from './missionDeployment.js';

export const RELAY_TYPE='relay-v15';
export const CAMP_FOCUSES=[
  {id:'rest',name:'Full Rest',recovery:45,detail:'Recover 45% maximum Chakra.'},
  {id:'train',name:'Light Training',recovery:30,detail:'Lead gains 10 Technical practice; recover 30% Chakra.'},
  {id:'scout',name:'Scout / Prepare',recovery:35,detail:'+3 to the next investigation; recover 35% Chakra.'},
  {id:'forage',name:'Forage / Resupply',recovery:35,detail:'Gather one field ration; recover 35% Chakra.'},
  {id:'bond',name:'Bond / Social',recovery:35,detail:'Record a shared camp experience; recover 35% Chakra.'},
  {id:'repair',name:'Repair / Objective Prep',recovery:35,detail:'+3 to the next repair check; recover 35% Chakra.'}
];
export const RELAY_STAGES={
  route:{title:'The hillside route',text:'A damaged trail marker points toward the relay circuit. Read the terrain or take the longer marked road.',skill:'Tracking'},
  repair:{title:'Restore the main relay',text:'The housing is intact, but the signal coil has failed. Each repair interval costs two hours and one supplied part.',skill:'Technical'},
  camp:{title:'Night at the relay shelter',text:'The cleared maintenance shelter offers a secure camp. Choose one focus for the night.'},
  investigate:{title:'Marks on the second station',text:'Old tool marks surround a working relay. Examine them before deciding whether they matter.',skill:'Investigation'},
  optional:{title:'An optional side relay',text:'The primary circuit is checked. Restore this damaged side relay for a 20% contract bonus. Skipping it does not reduce base pay.',skill:'Technical'},
  return:{title:'Return to Dawn',text:'File the mission report and return unused contract equipment.'}
};
export function relayContract(run) {
  const id=repeatContractId(run,`relay-v15-${run.seed||'campaign'}`);
  if(run.missions?.history?.some(x=>x.missionId===id))return null;
  return {id,engine:RELAY_TYPE,title:'Remote Signal Relay Maintenance',rank:'C',archetypeLabel:'Communications',destination:'Remote hills',terrain:'Rocky Hills',distanceDays:2,reward:300,objective:'Restore the main relay and inspect the second station.',client:'Dawn Communications Office',requestedUtility:['tracking','scouting'],publicRisk:'Remote terrain; limited support',expectedOpposition:'No hostile contact reported',civilianRisk:'Low',briefingConfidence:'Partial',briefingNotes:['Optional side relay: +20% if fully restored.','Repair parts and one field ration are supplied for this contract.','Known route is quiet. This first relay scenario has no combat encounter.'],route:{terrain:'Rocky Hills',hazards:['Damaged trail markers','Remote repair work'],nodes:[]}};
}
export function acceptRelay(run) {
  const contract=relayContract(run);
  if(!contract||run.missions?.activeMission)return {ok:false,run,reason:'A mission is already active or this contract is complete.'};
  return {ok:true,run:{...run,missions:{...run.missions,activeMission:{...contract,status:'accepted',acceptedDay:run.day||1,contract:{base:300,optionalBonus:60,primary:'Restore main relay; inspect second station',critical:'Return communications equipment',bonus:'Restore the side relay',advisory:'Preserve suspicious evidence when possible'}}}}};
}
export function deployRelay(run) {
  const mission=run.missions?.activeMission;
  if(mission?.engine!==RELAY_TYPE)return {ok:false,run,reason:'No relay contract accepted.'};
  if(mission.relay)return {ok:true,run};
  const readiness = missionDepartureReason(run);
  if (readiness) return { ok: false, run, reason: readiness };
  const battle=createCombat(run),actors=missionFieldAllies(run,battle.combatants).map(a=>{
    const student=run.squad?.find(s=>s.id===a.id);
    return {id:a.id,name:a.name,stats:a.stats,hp:a.hp,maxHp:a.maxHp,chakra:a.chakra,maxChakra:a.maxChakra,fieldSkills:student?skillProfile(student,run.seed):run.jonin?.fieldSkills||{},isJonin:a.id==='player-jonin'};
  });
  if(!actors.some(a=>a.hp>0&&!a.isJonin))return {ok:false,run,reason:'Select an available student before deploying.'};
  return {ok:true,run:{...run,missions:{...run.missions,activeMission:{...mission,status:'deployed',relay:{stage:'route',seed:mission.id,actors,parts:5,rations:1,hours:0,progress:0,optionalProgress:0,attempt:0,mainRestored:false,inspected:false,evidence:false,bonus:false,gains:{},log:[],camp:null}}}}};
}
export function relayPreview(run,leadId,mode='lead') {
  const s=run.missions.activeMission.relay,stage=RELAY_STAGES[s.stage],lead=s.actors.find(a=>a.id===leadId),jonin=s.actors.find(a=>a.isJonin);
  if(!stage.skill||!lead)return null;
  return checkPreview(mode==='takeover'?jonin:lead,stage.skill,{modifier:(mode==='coach'?5:0)+(s.stage==='investigate'?s.scoutBonus||0:['repair','optional'].includes(s.stage)?3+(s.repairBonus||0):0)});
}
function gain(s,id,skill,amount){s.gains[id]||={};s.gains[id][skill]=(s.gains[id][skill]||0)+amount;}
export function actRelay(run,action,leadId,mode='lead',expectedKey) {
  const mission=run.missions?.activeMission,old=mission?.relay;
  const bad=reason=>({ok:false,run,reason});
  if(!old||mission.engine!==RELAY_TYPE)return bad('No active relay mission.');
  if(expectedKey!==`${old.stage}:${old.attempt}`)return bad('This decision has already changed.');
  const s=structuredClone(old),stage=RELAY_STAGES[s.stage],lead=s.actors.find(a=>a.id===leadId&&!a.isJonin&&a.hp>0),jonin=s.actors.find(a=>a.isJonin&&a.hp>0);
  if(!['lead','coach','takeover'].includes(mode))return bad('Unknown mentoring mode.');
  if(!lead)return bad('Choose an available student.');
  if(mode!=='lead'&&!jonin)return bad('The Jonin is unavailable.');
  let message='';
  if(action==='withdraw'&&s.stage!=='return') {
    s.withdrawn=true;s.stage='return';message='Returned early. The contract will be assessed for completed work.';
  } else if(s.stage==='route'&&action==='road'){
    s.hours+=4;s.stage='repair';message='Took the marked road: four hours, no check.';
  } else if(s.stage==='camp'&&CAMP_FOCUSES.some(f=>f.id===action)){
    const f=CAMP_FOCUSES.find(f=>f.id===action);s.camp=f.name;s.hours+=8;
    const fed=s.rations>0;if(fed)s.rations--;
    const recovery=Math.max(0,f.recovery-(fed?0:10));
    for(const a of s.actors)if(a.hp>0)a.chakra=Math.min(a.maxChakra,a.chakra+Math.round(a.maxChakra*recovery/100));
    if(action==='train')gain(s,lead.id,'Technical',10);
    if(action==='scout')s.scoutBonus=3;
    if(action==='forage')s.rations++;
    if(action==='repair')s.repairBonus=3;
    if(action==='bond')s.sharedCamp=s.actors.filter(a=>a.hp>0).map(a=>a.id);
    s.stage='investigate';message=`${f.name}: secure camp, +${recovery}% maximum Chakra. Injuries unchanged.`;
  } else if(s.stage==='optional'&&action==='skip'){
    s.stage='return';message='Skipped the optional side relay. Base contract pay is unchanged.';
  } else if(s.stage==='repair'&&action==='leave'){
    s.stage='camp';message='Left the main relay unfinished; report will reflect incomplete primary work.';
  } else if(action==='check'&&stage.skill){
    if(['repair','optional'].includes(s.stage)&&s.parts<=0)return bad('No repair parts remain.');
    if(s.hours>=28)return bad('Daylight is running out. Continue without this repair or return.');
    const actor=mode==='takeover'?jonin:lead;
    const preview=relayPreview(run,leadId,mode);
    const check=resolveCheck(s.seed,`${s.stage}:${s.attempt}`,actor,stage.skill,{modifier:preview.capability-checkPreview(actor,stage.skill).capability});
    const practice=check.capability-check.difficulty>=12?0:check.result==='Strong success'?15:10;
    gain(s,lead.id,stage.skill,mode==='takeover'?Math.round(practice*.25):practice);
    const was=s.stage;s.hours+=2+(mode==='coach'?1:0);
    if(was==='route'){s.shortcut=check.progress>=2;s.hours+=s.shortcut?0:2;s.stage='repair';}
    if(was==='repair'||was==='optional'){
      s.parts--;s.repairBonus=0;const key=was==='repair'?'progress':'optionalProgress';s[key]+=check.progress;
      if(s[key]>=4){if(was==='repair'){s.mainRestored=true;s.stage='camp';}else{s.bonus=true;s.stage='return';}}
    }
    if(was==='investigate'){s.inspected=true;s.evidence=check.progress>=2;s.scoutBonus=0;s.stage='optional';}
    message=`${actor.name} · ${stage.skill}: ${check.result.toLowerCase()}. ${was==='route'?(s.shortcut?'Mapped a shorter path.':'Continued by the marked road.'):was==='investigate'?(s.evidence?'Preserved old tampering evidence; no active threat confirmed.':'Completed the station inspection; no reliable evidence collected.'):`Repair progress ${Math.min(4,s[was==='repair'?'progress':'optionalProgress'])}/4; one part used.`}`;
    s.checks=[...(s.checks||[]),{stage:was,leadId,actorId:actor.id,skill:stage.skill,mode,...check}];
  }else return bad('This action is not available here.');
  s.attempt++;s.log.push(message);
  return {ok:true,run:{...run,missions:{...run.missions,activeMission:{...mission,relay:s}}}};
}
export function relayReport(run) {
  const m=run.missions?.activeMission,s=m?.relay;if(!s)return run.lastMissionReport;
  const success=s.mainRestored&&s.inspected,outcome=success?'Success':s.mainRestored||s.inspected?'Partial success':'Failure';
  const base=success?m.contract.base:outcome==='Partial success'?Math.round(m.contract.base*.5):0;
  const bonus=success&&s.bonus?m.contract.optionalBonus:0,gross=base+bonus,squad=Math.round(gross*.7);
  return {id:`report-${m.id}`,engine:RELAY_TYPE,missionId:m.id,title:m.title,postedRank:m.rank,outcome,elapsedDays:Math.max(2,Math.ceil((s.hours+8)/16)),reward:{base,bonus,gross,squad,dawn:gross-squad,total:squad},gains:s.gains,checks:s.checks||[],log:s.log,seed:s.seed,contract:m.contract,actors:s.actors,evidence:s.evidence,shortcut:s.shortcut,sharedCamp:s.sharedCamp||[],finalized:false,acknowledged:false};
}
function fileRelayBase(run) {
  const m=run.missions?.activeMission;if(m?.engine!==RELAY_TYPE||m.relay?.stage!=='return')return {ok:false,run,reason:'Finish the route first.'};
  const report={...relayReport(run),finalized:true,completedDay:Number(run.day||1)+relayReport(run).elapsedDays};
  const squad=(run.squad||[]).map(student=>{
    const actor=report.actors.find(a=>a.id===student.id);if(!actor)return student;
    return {...student,fieldSkills:addPractice(actor.fieldSkills,report.gains[student.id]),development:{...student.development,fatigue:Math.min(100,Number(student.development?.fatigue||0)+report.elapsedDays+3),history:[...(student.development?.history||[]),{type:'Mission',day:report.completedDay,mission:report.title,outcome:report.outcome}],fieldService:[...(student.development?.fieldService||[]),...report.checks.filter(c=>c.leadId===student.id).map(c=>({missionId:m.id,skill:c.skill,result:c.result,mode:c.mode,independent:c.mode==='lead'}))]}};
  });
  return {ok:true,run:{...run,squad,day:report.completedDay,ryo:Number(run.ryo||0)+report.reward.squad,villageTreasury:Number(run.villageTreasury||0)+report.reward.dawn,lastMissionReport:report,missions:{...run.missions,activeMission:null,history:[...(run.missions.history||[]),report]},villageDiscoveries:[...(run.villageDiscoveries||[]),...(report.evidence?[{missionId:m.id,type:'Communications intelligence',note:'Old relay tampering evidence'}]:[]),...(report.shortcut?[{missionId:m.id,type:'Mapped route',note:'Relay circuit shortcut'}]:[]) ]}};
}

export function fileRelay(...args){const result=fileRelayBase(...args);if(!result.ok)return result;const run=settleMissionRewards(result.run);return {...result,run,...(result.report?{report:run.lastMissionReport}:{})};}

