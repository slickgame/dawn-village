export const clampSalvageSlide = (index,count) => Math.max(0,Math.min(count-1,index));

// Ignore taps, shallow diagonal motion, and small drags. A deliberate pull
// advances exactly one slide and stops at either end of the find.
export function salvageSwipeTarget(index,count,{dx,dy,width}) {
  const threshold=Math.min(68,Math.max(28,width*.12));
  if(Math.abs(dx)<threshold || Math.abs(dx)<=Math.abs(dy))return clampSalvageSlide(index,count);
  return clampSalvageSlide(index+(dx<0?1:-1),count);
}
