export const SUPPLY_ART={wagon:'/images/missions/supply_wagon_v24.png',stop:'/images/missions/supply_bandit_stop_v25.png',seal:'/images/missions/supply_broken_seal_v25.png',clinic:'/images/missions/supply_clinic_v25.png'};
export function supplyScene(stage){return ['approach','ready','combat','salvage'].includes(stage)?{src:SUPPLY_ART.stop,alt:'Scouted streamside loading platform and narrow bank route',label:'Streamside loading stop'}:{src:SUPPLY_ART.wagon,alt:'Overturned wagon beside the eastern road',label:'Eastern supply road'};}
export const SUPPLY_EVIDENCE={
 route:{title:'A way around the guards',fact:'Cart tracks branch behind the rocks.',effect:'Opens the covered interception.',icon:'map'},
 phrase:{title:'“Late delivery”',fact:'The driver heard the courier’s recognition phrase.',effect:'Opens a disguise approach for a Transformation user.',icon:'people'},
 fragile:{title:'The fragile crate',fact:'The broken seal identifies the coolant shipment.',effect:'Secure it first to follow the lookout without losing cargo.',image:SUPPLY_ART.seal}
};
export function supplyRecoveryCopy(report){const n=Number(report.crates||0);return n===3?{title:'All three crates are back',text:'The clinic receives the full shipment. The recovery contract is complete.'}:n>0?{title:`${n===1?'One crate':'Two crates'} made it home`,text:`${3-n===1?'One crate is':`${3-n} crates are`} still lost. The clinic accepts the recovered supplies; partial contract pay applies.`}:{title:'The supplies were not recovered',text:'The clinic still needs its shipment. No cargo recovery payment is due.'};}
