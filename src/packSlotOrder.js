export const packTokenUnits=(items)=>Object.entries(items || {}).flatMap(([id,n])=>
  Array.from({length:Number.isSafeInteger(n) && n>0?n:0},()=>id));
const emptyPack=(size)=>Array(size).fill(null);

// Position tokens are cosmetic. Reconcile them against current quantities so consumed items never reappear.
export function orderedPackTokens(pack,capacity,saved) {
  const available=packTokenUnits(pack);
  if (!Array.isArray(saved)) return [...available,...emptyPack(capacity)].slice(0,capacity);
  const visible=emptyPack(capacity);
  for (let i=0;i<capacity;i++) {
    const at=available.indexOf(saved[i]);
    if (at>=0) visible[i]=available.splice(at,1)[0];
  }
  for (const token of available) {
    const gap=visible.indexOf(null);
    if(gap<0) break;
    visible[gap]=token;
  }
  return visible;
}

