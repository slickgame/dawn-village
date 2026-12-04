import {rngFromSeed} from './generator.js';

export const FIELD_SKILLS = {
  Reconnaissance:['Perception','Agility'], Tracking:['Perception','Resolve'],
  Survival:['Perception','Resolve'], Stealth:['Agility','Control'],
  Investigation:['Perception','Control'], 'Field Medicine':['Control','Perception'],
  Technical:['Control','Perception'], 'Traps & Security':['Control','Perception'],
  Negotiation:['Resolve','Perception'], 'Animal Handling':['Resolve','Perception'], Command:['Resolve','Perception']
};
export const FIELD_TIERS=['Untrained','Familiar','Trained','Skilled','Expert','Master'];
// Working calibration; kept separate from attributes and combat proficiency.
export const PRACTICE_THRESHOLD=100;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function skillProfile(actor,seed='') {
  if(actor.fieldSkills) return actor.fieldSkills;
  const rng=rngFromSeed(`${seed}|field-skills|${actor.id}`);
  const stats=actor.hidden?.attributes||actor.stats||{};
  const order=Object.keys(FIELD_SKILLS).map(name=>({name,score:FIELD_SKILLS[name].reduce((s,k)=>s+Number(stats[k]||25),0)+rng()*30})).sort((a,b)=>b.score-a.score);
  const roll=rng(), levels=roll<.70?[2,1,1,1,1]:roll<.85?[2,1,1,1,1,1,1]:roll<.97?[2,2,1,1,1]:[3,2,1,1,1];
  return Object.fromEntries(order.map((x,i)=>[x.name,{tier:FIELD_TIERS[levels[i]||0],progress:0}]));
}
export function checkPreview(actor,skill,{difficulty=32,modifier=0,chanceBonus=0}={}) {
  const pair=FIELD_SKILLS[skill];
  if(!pair)throw Error('Unknown field skill');
  const stats=actor.stats||actor.hidden?.attributes||{};
  const tier=Math.max(0,FIELD_TIERS.indexOf(actor.fieldSkills?.[skill]?.tier||'Untrained'));
  const capability=.65*Number(stats[pair[0]]||0)+.35*Number(stats[pair[1]]||0)+tier*3+modifier;
  const chance=clamp(75+2*(capability-difficulty)+chanceBonus,5,95);
  return {capability,chance,difficulty,estimate:chance>=90?'Very favorable':chance>=75?'Favorable':chance>=60?'Reasonable':chance>=40?'Risky':chance>=20?'Poor':'Extreme'};
}
export function resolveCheck(seed,key,actor,skill,options={}) {
  const preview=checkPreview(actor,skill,options),roll=1+Math.floor(rngFromSeed(`${seed}|check|${key}`)()*100);
  const result=roll<=Math.max(5,preview.chance-60)?'Strong success':roll<=preview.chance?'Success':options.partial!==false&&roll<=Math.min(95,preview.chance+15)?'Partial':'Failure';
  return {...preview,roll,result,progress:result==='Strong success'?3:result==='Success'?2:result==='Partial'?1:0};
}
export function addPractice(profile,gains) {
  const next=structuredClone(profile);
  for(const [skill,amount] of Object.entries(gains||{})) {
    const old=next[skill]||{tier:'Untrained',progress:0},index=Math.max(0,FIELD_TIERS.indexOf(old.tier));
    const total=Number(old.progress||0)+amount,advance=index<5&&total>=PRACTICE_THRESHOLD;
    next[skill]={tier:FIELD_TIERS[index+(advance?1:0)],progress:index===5?0:total-(advance?PRACTICE_THRESHOLD:0)};
  }
  return next;
}
