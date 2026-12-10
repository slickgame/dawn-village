const LEGACY = {Weak:64,Standard:72,Strong:82,Exceptional:92};
export function joninAttribute(jonin,key){
 const value=jonin?.attributes?.[key];
 return Number.isFinite(value)?Math.max(0,Math.min(100,value)):(LEGACY[jonin?.priorities?.[key]]||72);
}
