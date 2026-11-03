import React from 'react';
import {firestormQueuePreview,primedFirestorms} from './firestormCombat.js';
import {sensoryVisibleTo} from './sensory.js';
import {activeFirestormZones} from './firestormZone.js';
import {fireEnvironmentRead} from './fireEnvironment.js';
export default function FirestormQueue({battle,current,disabled,onChange,onAct}){
 const active=primedFirestorms(battle),mine=active.find(r=>r.primerId===current.id||r.partnerId===current.id);
 const moves=current.actions?.filter(m=>['fire-wall','vacuum-pull'].includes(m.id))||[];
 if(!moves.length&&!mine&&!active.length)return null;
 const choice=current.firestormChoice||{},preview=firestormQueuePreview(battle,current),request=preview.request;
 const update=patch=>onChange({...choice,...patch});
 const partners=battle.combatants.filter(a=>a.id!==current.id&&a.side===current.side&&a.hp>0&&a.actions?.some(m=>m.id===(request.primerComponent==='fire-wall'?'vacuum-pull':'fire-wall')));
 return <section aria-label="Firestorm Vortex queue" className="panel">
  <h3>Firestorm Vortex · paired technique</h3>
  <p>{fireEnvironmentRead(battle)}</p>
  {active.map(r=><p key={r.id}>Primed: {battle.combatants.find(a=>a.id===r.primerId)?.name} → {battle.combatants.find(a=>a.id===r.partnerId)?.name} · {r.targetBand} · before primer’s next action · Chemistry {r.chemistry} / Drill {r.drill} · {Math.round(r.math.successChance)}% synchronization · {r.primerCost} Chakra paid / {r.partnerCost} held</p>)}
  {mine?<div><button disabled={disabled||mine.partnerId!==current.id} onClick={()=>onAct('firestorm-complete')}>Complete Firestorm</button><button disabled={disabled} onClick={()=>onAct('firestorm-cancel')}>Cancel reservation</button><p>Cancellation keeps the primer’s spent cost and resolves legal reduced effects. Taking another Fight action also cancels.</p></div>:moves.length>0&&<>
   <label>Component <select disabled={disabled} value={request.primerComponent} onChange={e=>update({component:e.target.value,partnerId:''})}>{moves.map(m=><option key={m.id} value={m.id}>{m.label} · {m.handSigns} signs</option>)}</select></label>
   <label>Partner <select disabled={disabled} value={request.partnerId||''} onChange={e=>update({partnerId:e.target.value})}><option value="">Choose teammate</option>{partners.map(a=><option key={a.id} value={a.id}>{a.name}</option>)}</select></label>
   <label>Boundary <select disabled={disabled} value={request.boundary} onChange={e=>update({boundary:e.target.value,targetBand:'Mid',targetIds:[]})}><option>Front-Mid</option><option>Mid-Back</option></select></label>
   <label>Vortex band <select disabled={disabled} value={request.targetBand} onChange={e=>update({targetBand:e.target.value,targetIds:[]})}>{request.boundary.split('-').map(b=><option key={b}>{b}</option>)}</select></label>
   <div>{battle.combatants.filter(a=>a.side!==current.side&&a.hp>0&&(a.formationBand||'Front')===request.targetBand&&sensoryVisibleTo(current,a)).map(a=><label key={a.id}><input type="checkbox" disabled={disabled||!request.targetIds.includes(a.id)&&request.targetIds.length>=3} checked={request.targetIds.includes(a.id)} onChange={()=>update({targetIds:request.targetIds.includes(a.id)?request.targetIds.filter(id=>id!==a.id):[...request.targetIds,a.id]})}/>{a.name}</label>)}</div>
   <p>{preview.ok?`${preview.primerCost} + ${preview.partnerCost} Chakra · Chemistry ${preview.chemistry} / Drill ${preview.drill} · ${Math.round(preview.math.successChance)}% synchronization; separate target checks.`:preview.reason}</p>
   <p>Interruption can break the prime. Fire zone can burn allies in its band. Both main actions and component cooldowns are spent; no full component double damage. Learn through paid Firestorm Pair Drills.</p>
   <button disabled={disabled||!preview.ok} onClick={()=>onAct('firestorm-prime')}>Prime Firestorm</button>
  </>}
  {activeFirestormZones(battle).map(z=><p key={z.id}>Fire zone: {z.band} · Burn I on first exposure · expires at partner’s next completed turn.</p>)}
 </section>;
}
