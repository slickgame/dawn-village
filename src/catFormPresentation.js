// Presentation only: transformation ends with the technique, never persists in combat state.
export function catFormPose(actor,beat,phase){
 if(actor?.hp<=0||actor?.id!==beat?.actorId||!['attack','miss'].includes(beat?.type)||!['release','impact'].includes(phase))return null;
 return beat.action==='Mutant Cat Form: Swipe'?'swipe':beat.action==='Mutant Cat Form: Intimidate'?'pounce_ready':null;
}
