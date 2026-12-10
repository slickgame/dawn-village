// Master workbook: Combat Calibration row7; Scaling Rules rows123–124.
export function effectiveValue(value){const a=Math.max(0,Math.min(100,Number(value)||0));return Math.min(a,60)+.5*Math.min(Math.max(a-60,0),20)+.25*Math.min(Math.max(a-80,0),20);}
// Working creator calibration uses the planned creation cap, leaving growth to100.
export const startingMedicalScore=j=>j?.specialty==='Medical Arts'?70:
 j?.medicalBackground==='hospital'&&j.attributes?.Control>=75?40:0;
export const medicalScore=a=>Number(a?.medicalProficiency??a?.jonin?.medicalProficiency??a?.sourceStudent?.hidden?.specialtyAptitudes?.['Medical Arts']??startingMedicalScore(a?.jonin));
export const medicalPotency=a=>.35*effectiveValue(a?.stats?.Control)+.65*effectiveValue(medicalScore(a));
export const medicalEffectChance=(a,t,base)=>Math.round(Math.max(10,Math.min(95,base+.25*(.4*effectiveValue(a.stats?.Control)+.6*effectiveValue(medicalScore(a))-effectiveValue(t.stats?.Vitality)))));
export function medicalAttackValue(a,action){
 const hybrid=action.medicalHybrid,offense=hybrid?.7*effectiveValue(a.stats.Control)+.3*effectiveValue(a.stats.Strength):effectiveValue(a.stats.Strength);
 const proficiency=hybrid?.7*effectiveValue(medicalScore(a))+.3*effectiveValue(a.disciplines.Taijutsu):effectiveValue(a.disciplines.Taijutsu);
 return action.basePower*(1+offense/100)*(1+.004*proficiency);
}

