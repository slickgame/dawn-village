// Staged atomic settlement boundary. Adapters MUST be synchronous, pure apart
// from the supplied draft, and use the supplied replayable random tape.
// No default damage adapter: a missing consumer must never discard effects.
const failure=(state,reason)=>({ok:false,state,reason});
const finite=n=>typeof n==='number'&&Number.isFinite(n);
const validPayload=p=>p&&Array.isArray(p.targetIds)&&p.targetIds.every(x=>typeof x==='string')&&new Set(p.targetIds).size===p.targetIds.length&&['Front-Mid','Mid-Back'].includes(p.boundary)&&p.boundary.split('-').includes(p.targetBand)&&(
 p.kind==='fusion'&&p.resultId==='COM-001'&&finite(p.unmitigatedBudget)&&p.unmitigatedBudget>=0&&p.fullComponents===false||
 p.kind==='reduced-components'&&p.burnII===false&&Array.isArray(p.components)&&p.components.length<=2&&p.components.every(c=>typeof c.actorId==='string'&&['fire-wall','vacuum-pull'].includes(c.componentId)&&c.scale===.6)
);

// An outcome and its effect receipt commit together. Persist this returned state
// as one save; never persist the adapter's intermediate draft.
export function applyFirestormSettlement(state,id,{fusion,reduced,randomTape}={}){
 const matches=(state.firestormSettlements||[]).filter(x=>x.id===id);
 if(matches.length!==1)return failure(state,'Exactly one committed settlement required.');
 const settlement=matches[0],reservations=(state.firestormReservations||[]).filter(x=>x.id===id),reservation=reservations[0];
 if(reservations.length!==1||!['succeeded','failed','cancelled'].includes(settlement.status)||reservation.status!==settlement.status||reservation.primerId!==settlement.primerId||reservation.partnerId!==settlement.partnerId)return failure(state,'Settlement/reservation mismatch.');
 const fingerprint=JSON.stringify(settlement),receipt=state.firestormEffectReceipts?.[id];
 if(receipt){return receipt.fingerprint===fingerprint?{ok:true,state,alreadyApplied:true}:failure(state,'Applied settlement changed.');}
 const p=settlement.payload;
 if(!validPayload(p)||p.kind==='fusion'&&settlement.status!=='succeeded'||p.kind==='reduced-components'&&settlement.status==='succeeded')return failure(state,'Invalid settlement payload.');
 if(p.targetIds.some(t=>!reservation.targetIds.includes(t))||p.boundary!==reservation.boundary||p.targetBand!==reservation.targetBand)return failure(state,'Uncommitted geometry.');
 if(p.kind==='reduced-components'&&(new Set(p.components.map(c=>c.actorId)).size!==p.components.length||p.components.some(c=>c.actorId===reservation.primerId?c.componentId!==reservation.primerComponent:c.actorId!==reservation.partnerId||c.componentId!==reservation.partnerComponent||settlement.status==='cancelled')))return failure(state,'Unpaid or mismatched component.');
 const resolver=p.kind==='fusion'?fusion:reduced;
 if(typeof resolver!=='function')return failure(state,'Effect adapter unavailable.');
 if(!Array.isArray(randomTape)||!randomTape.every(n=>finite(n)&&n>=0&&n<1))return failure(state,'A valid replayable random tape is required.');
 const draft=structuredClone(state),committed=structuredClone(settlement);let used=0;
 const roll=()=>{if(used>=randomTape.length)throw new Error('Random tape exhausted.');return randomTape[used++];};
 const protectedState=JSON.stringify([draft.firestormReservations,draft.firestormSettlements,draft.firestormEffectReceipts,draft.comboActionReceipts,draft.comboKnowledge,draft.pairChemistry]);
 const resources=JSON.stringify(draft.combatants.map(a=>[a.id,a.chakra,a.cooldowns]));
 try{
  const result=resolver(draft,committed,roll);
  if(result?.then||result?.ok!==true)throw new Error('Effect adapter did not complete synchronously.');
  if(protectedState!==JSON.stringify([draft.firestormReservations,draft.firestormSettlements,draft.firestormEffectReceipts,draft.comboActionReceipts,draft.comboKnowledge,draft.pairChemistry]))throw new Error('Effect adapter changed transaction records.');
  if(resources!==JSON.stringify(draft.combatants.map(a=>[a.id,a.chakra,a.cooldowns])))throw new Error('Effect adapter repaid or altered participant resources.');
  if(draft.combatants.some(a=>!finite(a.hp)||a.hp<0))throw new Error('Invalid resulting HP.');
  const releasedComponents=result.releasedComponents;
  if(releasedComponents!==undefined&&(!Array.isArray(releasedComponents)||p.kind!=='reduced-components'||
   new Set(releasedComponents).size!==releasedComponents.length||releasedComponents.some(component=>!p.components.some(row=>row.componentId===component))))throw new Error('Invalid released components.');
  draft.firestormEffectReceipts={...draft.firestormEffectReceipts,[id]:{fingerprint,randomUsed:used,status:settlement.status,
   ...(releasedComponents!==undefined?{releasedComponents:[...releasedComponents]}:{})}};
  return {ok:true,state:draft,alreadyApplied:false,randomUsed:used};
 }catch(error){return failure(state,error instanceof Error?error.message:'Effect adapter failed.');}
}
