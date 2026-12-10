// Raw attributes only. Technique/discipline proficiency keeps its own 0–100 scale.
export const ATTRIBUTE_RANK_BASE={Genin:58,Chunin:75,Jonin:90};
export const ATTRIBUTE_KEYS=['Vitality','Strength','Agility','Chakra','Control','Perception','Resolve'];
const rankKey=rank=>String(rank||'Genin').normalize('NFD').replace(/[\u0300-\u036f]/g,'');
export function attributeAssessment(value) {
  if (value >= 68) return 'Excellent';
  if (value >= 58) return 'Good';
  if (value >= 48) return 'Average';
  if (value >= 38) return 'Below Average';
  return 'Poor';
}

export function ensureAttributeGrowth(student){
 if(!student?.hidden)return student;
 const saved=student.hidden.attributePotential||{};
 const attributePotential=Object.fromEntries(ATTRIBUTE_KEYS.map(k=>[k,Number.isFinite(saved[k])?saved[k]:Math.max(-4,Math.min(5,Math.round((Number(student.hidden.growth?.[k]??50)-50)/10)))||0]));
 return {...student,hidden:{...student.hidden,attributePotential}};
}
export function attributeCeiling(student,key){
 const s=ensureAttributeGrowth(student),base=ATTRIBUTE_RANK_BASE[rankKey(s?.rank)]??ATTRIBUTE_RANK_BASE.Genin;
 return Math.min(99,base+(s?.hidden?.attributePotential?.[key]||0)+Math.min(6,Math.max(0,Number(s?.development?.attributeCapBonuses?.[key]||0))));
}
export function attributeGain(student,key,amount,{missionRank=null}={}){
 const before=Number(student.hidden?.attributes?.[key]||0),ceiling=attributeCeiling(student,key);
 const multiplier=missionRank==='D'?(before>=75?.1:before>=65?.25:before>=55?.5:1):1;
 const after=before+Math.min(Math.max(0,ceiling-before),Math.max(0,Number(amount)||0)*multiplier);
 return {before,after,gain:after-before,ceiling,multiplier};
}
// Event IDs persist permanently; replays cannot increase a ceiling twice.
export function grantAttributeMilestone(student,key,eventId,amount=2){
 if(!ATTRIBUTE_KEYS.includes(key)||!eventId||student.development?.attributeMilestones?.includes(eventId))return student;
 const d=student.development||{};
 return {...student,development:{...d,attributeMilestones:[...(d.attributeMilestones||[]),eventId],attributeCapBonuses:{...d.attributeCapBonuses,[key]:Math.min(6,Number(d.attributeCapBonuses?.[key]||0)+Math.max(0,amount))}}};
}

