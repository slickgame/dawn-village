// Persistent story facts. A medicine dose is not a verified cure.
export function naoStory(run) {
 const contact=run?.missionContacts?.nao;
 if(!contact)return null;
 const reports=[...(run.missions?.history||[])].filter(r=>r.engine==='herb-v28'&&r.actualRank!=='D'&&r.resolution&&r.resolution!=='gather');
 const unique=new Map(reports.map(r=>[r.missionId,r]));
 let helped=!!contact.helped, fought=!!contact.fought;
 for(const r of unique.values()){helped ||= ['give','share'].includes(r.resolution);fought ||= ['fight','defeat'].includes(r.resolution);}
 helped ||= ['give','share'].includes(contact.lastOutcome);
 fought ||= ['fight','defeat'].includes(contact.lastOutcome);
 return {...contact,helped,fought,stance:fought&&!contact.trustRepaired?'Wary':helped||contact.trustRepaired?'Cooperative':'Distant',trustRepaired:!!contact.trustRepaired,
   residence:contact.residence||'Camp',brotherResidence:contact.brotherResidence||'Camp',brotherHealed:contact.brotherHealed===true};
}
export function naoEncounterEligible(run){const s=naoStory(run);return !s||!(s.encounterRetired||s.residence==='Dawn'||s.brotherResidence==='Dawn');}
export function naoInvitationStatus(run){const s=naoStory(run);if(!s)return {willing:false,label:'Meet Nao first'};
 if(s.residence==='Dawn')return {willing:false,label:'Already living in Dawn'};
 if(s.fought&&!s.trustRepaired)return {willing:false,label:'Repair trust before discussing a move'};
 if(!s.helped&&!s.trustRepaired)return {willing:false,label:'Offer meaningful help before discussing a move'};
 return {willing:true,label:'Open to discussing Dawn after a clinic referral'};
}
export function rememberNao(run,report){
 const previous=naoStory(run)||{};
 if(report.actualRank==='D'||!report.resolution||report.resolution==='gather')return run.missionContacts||{};
 const fought=previous.fought||['fight','defeat'].includes(report.resolution);
 const helped=previous.helped||['give','share'].includes(report.resolution);
 const trustRepaired=['fight','defeat'].includes(report.resolution)?false:!!previous.trustRepaired;
 const retired=previous.encounterRetired||(previous.residence==='Dawn'&&previous.brotherResidence==='Dawn'&&previous.brotherHealed);
 return {...run.missionContacts,nao:{...previous,name:'Nao',lastOutcome:report.resolution,helped,fought,trustRepaired,
   stance:fought&&!trustRepaired?'Wary':helped||trustRepaired?'Cooperative':'Distant',
   brotherTreatment:previous.brotherHealed?'Recovery confirmed':report.naoLeaves===4?'Full dose delivered':report.naoLeaves===2?'Partial dose delivered':'No dose verified',
   encounterRetired:!!retired,missionId:report.missionId}};
}
