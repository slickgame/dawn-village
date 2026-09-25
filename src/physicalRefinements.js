import {hasCondition} from './combatConditions.js';

// Separate from lifetime usage: old saves receive no retroactive refinement.
export function studyPursuingStep(record={},known=[],label){
 if(label!=='Driving Strike'||!known.includes(label))return {record};
 const old=record.physicalRefinements?.['pursuing-step']||{};
 const before=Math.min(16,Number(old.uses||0));
 if(before>=16)return {record};
 const uses=before+1,progress=Math.floor(uses/4)*25;
 return {record:{...record,physicalRefinements:{...record.physicalRefinements,'pursuing-step':{uses,progress}}},discovery:uses%4===0?{from:label,to:'Driving Strike: Pursuing Step',progress,learned:uses===16,refinement:true}:null};
}
export function pursuitProgress(actor){
 // Timeline execution temporarily treats Genin as commanded Jonin; use their
 // preserved source record rather than that temporary execution kind.
 const record=actor?.sourceStudent?.development||actor?.jonin;
 return Math.min(100,Number(record?.physicalRefinements?.['pursuing-step']?.progress||0));
}
export const pursuitAccuracy=(actor,target,action)=>action?.id==='driving-strike'&&pursuitProgress(actor)>=100&&(hasCondition(target,'slow')||hasCondition(target,'off-balance'))?10:0;
export const hasOrdinaryGuard=actor=>!!actor?.guarding&&(!actor.guardSource||actor.guardSource==='guard');
export const bracedMultiplier=(actor,action)=>action?.id==='braced-thrust'&&hasOrdinaryGuard(actor)?1.15:1;
export function physicalInteraction(actor,target,action){
 if(action.id==='kunai-feint')return 'Spends 1 kunai on commitment. Defense Down: 1 turn. Guard Recovery cures.';
 if(action.id==='low-feint')return 'Defense Down: 1 turn. Guard Recovery cures. No balance opening or stacked bonus.';
 if(action.id==='covering-retreat')return 'Other ally until their turn. Contact physical only. Shares Defense Up; no stacking.';
 if(action.id==='guard-break')return hasOrdinaryGuard(target)?'Breaks ordinary Guard on a hit. Misses and Substitution preserve it.':'Light hit. Protect and chakra defenses still reduce damage.';
 if(action.id==='prepared-draw')return 'Next sword attack within 2 turns. Shares Accuracy Up; no stacking or extra strike.';
 if(action.id==='double-needle')return 'Spends 2 senbon, even on misses. One Slow roll; lasts 2 turns. Mobility Recovery cures.';
 if(action.id==='rallying-signal')return 'Another ally only. Spends your turn. No healing or Footing; illusions and injuries remain.';
 if(action.id==='driving-strike')return pursuitProgress(actor)>=100?(pursuitAccuracy(actor,target,action)?'Pursuing Step: +10 accuracy before the 99% cap against Slow or Off-Balance.':'Pursuing Step learned: +10 accuracy against Slow or Off-Balance.'):`Pursuing Step study: ${pursuitProgress(actor)}%. Four new recorded uses grant 25%; learned at 100%.`;
 if(action.id==='braced-thrust')return hasOrdinaryGuard(actor)?'Braced Thrust: +15% damage. Spends your ordinary Guard on commitment, even on a miss.':'No ordinary Guard: standard staff damage. Chakra barriers and allied Protect are not spent.';
 if(action.id==='wrist-tap')return 'May weaken the next physical attack by 15%; expires in 2 turns. Ninjutsu unaffected. Strength Recovery cures.';
 return null;
}
