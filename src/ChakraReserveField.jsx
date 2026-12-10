import React from 'react';
import {reserveReleaseReason,releaseFieldReserve} from './chakraReserve.js';
export default function ChakraReserveField({run,onChange}){
 const m=run.missions?.activeMission,s=m?.cat||m?.herb;
 if(!s||['combat','return'].includes(s.stage)||m.encounterState?.status==='combat')return null;
 const actors=s.actors.filter(a=>!reserveReleaseReason(a));if(!actors.length)return null;
 return <section aria-label="Prepared Chakra reserves"><h3>Chakra Reserve</h3>{actors.map(a=><div key={a.id}><span>{a.name}: {a.chakra}/{a.maxChakra} Chakra · {a.chakraReserve.amount} sealed</span><button onClick={()=>onChange(releaseFieldReserve(run,a.id))}>Release {a.chakraReserve.amount} stored Chakra</button><small>Once this mission; restores the reserved maximum. No new Chakra is created.</small></div>)}</section>;
}
