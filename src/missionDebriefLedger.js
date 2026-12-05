// The village ledger displays settled report data, not the chest's original offer.
export function usesMissionDebriefLedger(report) {
  return ['cat-v18','herb-v28'].includes(report?.engine) &&
    Array.isArray(report.routeMap?.visited) && !report.routeMap.visited.includes('12:0');
}

const positive = items => Object.entries(items||{}).filter(([,n])=>Number.isSafeInteger(n)&&n>0);
const sources = {chest:'Chest find',key:'Shared key ring',field:'Found on the route',victory:'Victory reward',completion:'Report reward'};

export function missionDebriefFinds(report) {
  const cards=positive(report?.returnedEquipment).map(([id,count])=>({
    key:'armory:'+id,kind:'gear',id,count,
    detail:report.finalized?'Added to Dawn Armory':'For Dawn Armory on filing',
  }));
  (report?.loot||[]).forEach((drop,index)=>{
    if(!drop||drop.rarity==='None'||['left','pending'].includes(drop.status))return;
    const key=drop.id||'find:'+index;
    const detail=sources[drop.channel]||'Field find';
    const entries=drop.carriers?.length?drop.carriers:[{items:drop.items,name:drop.carrier?.name}];
    for(let i=0;i<entries.length;i++){
      const entry=entries[i];
      for(const [id,count] of positive(entry.items)){
        cards.push({key:key+':'+i+':'+id,kind:'supply',id,count,detail:entry.name?detail+' · '+entry.name:detail});
      }
    }
    for(const [id,count] of positive(drop.keys))cards.push({key:key+':key:'+id,kind:'key',id,count,detail:sources.key});
    if(drop.technique)cards.push({key:key+':insight',kind:'insight',label:drop.label,detail});
  });
  for(const [i,scroll] of (report?.foundScrolls||[]).entries()){
    if(scroll?.title)cards.push({key:'scroll:'+i,kind:'scroll',label:scroll.title,detail:'Recovered scroll'});
  }
  return cards;
}

export function missionDebriefVitals(actor) {
  const hp=Number.isFinite(actor?.hp)?Math.max(0,actor.hp):null;
  const maxHp=Number.isFinite(actor?.maxHp)&&actor.maxHp>0?actor.maxHp:null;
  const ratio=maxHp!==null&&hp!==null?Math.min(1,hp/maxHp):null;
  return {hp,maxHp,ratio,tone:hp===0?'ko':ratio!==null&&ratio<.35?'low':'stable'};
}

const conceptCast={ren:['Akira Ibara',0,'ledger-akira.webp'],kiko:['Yuzu Kaji',1,'ledger-yuzu.webp'],nobu:['Sumi Aven',2,'ledger-sumi.webp'],rin:['Rin',3,'ledger-rin.webp']};
const conceptMember=person=>Object.hasOwn(conceptCast,person?.appearance)&&conceptCast[person.appearance][0]===person.name;

export function missionLedgerRosterOrder(people) {
  // Only reproduce the approved composition when this actual four-shinobi cast is present.
  if(people.length!==4||new Set(people.map(person=>person.appearance)).size!==4||!people.every(conceptMember))return people;
  return [...people].sort((a,b)=>conceptCast[a.appearance][1]-conceptCast[b.appearance][1]);
}

export function missionLedgerPortrait(person,badge) {
  // Preserve the condition art for KO, low HP, and any real medical flag.
  const {ratio}=missionDebriefVitals(person);
  return !badge&&ratio!==null&&ratio>=.55&&conceptMember(person)?conceptCast[person.appearance][2]:null;
}
