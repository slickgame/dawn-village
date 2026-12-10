import {isAreaAttack} from './academyDefenses.js';
export function disguiseOptions(state,actor){return {models:state.combatants.filter(a=>a.hp>0&&a.id!==actor.id),observers:state.combatants.filter(a=>a.hp>0&&a.side!==actor.side)};}
export function disguiseChoice(state,actor){const o=disguiseOptions(state,actor),c=actor.transformationChoice||{};return {modelId:c.modelId||o.observers[0]?.id,observerId:c.observerId||o.observers[0]?.id};}
export function disguiseContext(state,actor,choice=disguiseChoice(state,actor)){
 const model=state.combatants.find(a=>a.id===choice.modelId&&a.id!==actor.id&&a.hp>0),observer=state.combatants.find(a=>a.id===choice.observerId&&a.side!==actor.side&&a.hp>0);
 if(!model||!observer)return null;
 const mode=model.side===actor.side?'ally':'enemy',key=`${actor.id}:${model.id}`;
 const exposure=Math.min(3,Number(observer.disguiseRecognition?.[key]||0));
 const proficiency=Number(actor.actions?.find(a=>a.id==='transformation')?.proficiency?.score??50);
 const chance=Math.max(10,Math.min(85,55+(proficiency-50)*.15+(Number(actor.stats?.Control||50)-Number(observer.stats?.Perception||50))*.5-exposure*15));
 return {model,observer,mode,key,chance};
}
export function chooseTransformation(state,actorId,choice){const actor=state?.combatants.find(a=>a.id===actorId);if(!actor||actor.hp<=0||actor.casting||actor.side!=='ally'||state.winner||state.order[state.turnIndex]!==actorId)return state;return {...state,combatants:state.combatants.map(a=>a.id===actorId?{...a,transformationChoice:{...disguiseChoice(state,actor),...choice}}:a)};}
export function prepareDisguise(state,actor,choice,roll=Math.random){const c=disguiseContext(state,actor,choice);if(!c)return null;const fooled=roll()*100<c.chance;return {...c,fooled,prepared:{mode:c.mode,modelId:c.model.id,modelName:c.model.name,observerId:c.observer.id,observerName:c.observer.name,fooled,expiresAt:Number(actor.conditionTurn||0)+1}};}
export function disguiseSummary(state,actor){const c=disguiseContext(state,actor);return c?`${c.model.name} appearance; ${c.chance}% chance to fool ${c.observer.name} after a successful cast. ${c.mode==='ally'?`Their next direct attack on ${c.model.name} may hit ${actor.name} instead.`:`Their next direct attack on ${actor.name} loses 15 accuracy points if fooled.`} Area attacks bypass deception. Ends next own turn or on damage.`:'Choose a living model and enemy observer.';}
export function disguisePenalty(attacker,target,action){const d=target?.disguise;return d?.fooled&&d.mode==='enemy'&&d.observerId===attacker.id&&!isAreaAttack(action)?15:0;}
export function disguiseRedirect(combatants,attacker,target,action){if(isAreaAttack(action))return target;return combatants.find(a=>a.hp>0&&a.disguise?.fooled&&a.disguise.mode==='ally'&&a.disguise.modelId===target.id&&a.disguise.observerId===attacker.id)||target;}
export function consumeDisguise(target,attacker,action){if(target.disguise?.fooled&&target.disguise.observerId===attacker.id&&!isAreaAttack(action))target.disguise=null;}
