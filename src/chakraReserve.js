// Locked capacity10; material economy and one-main-action release are working policies.
export const knowsChakraReserve=actor=>[...(actor?.jonin?.knownTechniques||[]),...(actor?.knownTechniques||[]),...(actor?.techniques||[]),...(actor?.actions||[]).map(a=>a.label)].includes('Chakra Reserve Seal');
export function reserveReleaseReason(actor){
 const r=actor?.chakraReserve;
 if(!actor||actor.hp<=0)return 'Requires a conscious ninja.';
 if(!r||r.used||!Number.isSafeInteger(r.amount)||r.amount<1||r.amount>10||!Number.isFinite(r.baseMax)||r.baseMax!==actor.maxChakra+r.amount)return 'No prepared Chakra reserve remains this mission.';
 return null;
}
export function prepareChakraReserve(actor,amount,missionId){
 if(!Number.isSafeInteger(amount)||amount<1||amount>10||amount>actor.chakra||amount>=actor.maxChakra||actor.chakraReserve)return actor;
 return {...actor,chakra:actor.chakra-amount,maxChakra:actor.maxChakra-amount,chakraReserve:{amount,baseMax:actor.maxChakra,used:false,missionId}};
}
export function releaseChakraReserve(actor){
 if(reserveReleaseReason(actor))return actor;
 const r=actor.chakraReserve;return {...actor,maxChakra:r.baseMax,chakra:Math.min(r.baseMax,actor.chakra+r.amount),chakraReserve:{...r,amount:0,used:true}};
}
export function releaseFieldReserve(run,actorId){
 const m=run?.missions?.activeMission,key=m?.cat?'cat':m?.herb?'herb':null,field=key&&m[key];
 if(!field||['combat','return'].includes(field.stage)||m.encounterState?.status==='combat')return run;
 const actor=field.actors.find(a=>a.id===actorId);if(reserveReleaseReason(actor))return run;
 const next=releaseChakraReserve(actor),resources=m.resources?{...m.resources,allies:{...m.resources.allies,[actorId]:{...m.resources.allies?.[actorId],...next,chakraRatio:next.chakra/next.maxChakra}}}:undefined;
 return {...run,missions:{...run.missions,activeMission:{...m,[key]:{...field,actors:field.actors.map(a=>a.id===actorId?next:a)},...(resources?{resources}:{})}}};
}
