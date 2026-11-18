// Academy preparations live on the combatant and survive checkpoint JSON.
export const SUBSTITUTION_THRESHOLDS=[20,30,50];
export function substitutionChoice(value){
 const mode=['next','fatal','heavy','critical-heavy'].includes(value?.mode)?value.mode:'next';
 return {mode,percent:SUBSTITUTION_THRESHOLDS.includes(Number(value?.percent))?Number(value.percent):30};
}
export function substitutionLabel(actor,choice=actor?.substitutionChoice){
 const c=substitutionChoice(choice);
 if(c.mode==='critical-heavy')return 'Critical or Heavy hit';
 return c.mode==='fatal'?'Fatal hit':c.mode==='heavy'?`Hit ≥ ${c.percent}% max HP (${Math.ceil((actor?.maxHp||0)*c.percent/100)} HP)`:'Next damaging hit';
}
export function chooseSubstitution(state,actorId,choice){
 if(!state||state.winner)return state;
 const actor=state.combatants.find(a=>a.id===actorId);
 if(!actor||actor.hp<=0||actor.side!=='ally'||actor.casting||state.order[state.turnIndex]!==actorId)return state;
 return {...state,combatants:state.combatants.map(a=>a.id===actorId?{...a,substitutionChoice:substitutionChoice(choice)}:a)};
}
export function clonePriority(value) {
 const mode = ['ally','spread'].includes(value?.mode) ? value.mode : 'self';
 return {mode, targetId:mode === 'self' ? null : value.targetId ?? null};
}
export function clonePriorityTargets(state, actor) {
 return (state?.combatants || []).filter(target => target.id !== actor.id && target.side === actor.side &&
  target.hp > 0 && !target.incapacitated && !target.noIndependentTurn && target.kind !== 'puppet');
}
export function clonePlan(state, actor, choice=actor?.clonePriority) {
 if(!actor||actor.hp<=0)return null;
 const selected=clonePriority(choice);
 if(selected.mode==='self')return {mode:selected.mode,recipients:[actor],baseChance:50};
 const target=clonePriorityTargets(state,actor).find(candidate=>candidate.id===selected.targetId);
 if(!target)return null;
 return {mode:selected.mode,recipients:selected.mode==='ally'?[target]:[actor,target],baseChance:selected.mode==='ally'?50:25};
}
export function chooseClonePriority(state, actorId, choice) {
 const actor=state?.combatants?.find(candidate=>candidate.id===actorId);
 if(!actor||actor.side!=='ally'||actor.casting||state.winner||state.order?.[state.turnIndex]!==actorId||!clonePlan(state,actor,choice))return state;
 return {...state,combatants:state.combatants.map(target=>target.id===actorId?{...target,clonePriority:clonePriority(choice)}:target)};
}
export function prepareClone(actor, details={}) {
 return {...actor, cloneDecoy:{...details, expiresAt:Number(actor.conditionTurn||0)+3}};
}
export function applyClonePlan(combatants, caster, plan) {
 const control=Number(caster.stats?.Control??50);
 const proficiency=Number(caster.actions?.find(move=>move.id==='clone-technique')?.proficiency?.score??50);
 const strength=.75*control+.25*proficiency;
 for(const target of combatants)if(target.cloneDecoy?.ownerId===caster.id)target.cloneDecoy=null;
 for(const recipient of plan.recipients) {
  const target=combatants.find(candidate=>candidate.id===recipient.id);
  if(target)Object.assign(target,prepareClone(target,{ownerId:caster.id,mode:plan.mode,strength,baseChance:plan.baseChance}));
 }
}
export function clonePlanLabel(plan) {
 if(!plan)return 'Choose a conscious ally to protect.';
 const names=plan.recipients.map(recipient=>recipient.name).join(' and ');
 return `${names} · ${plan.baseChance}% base diversion per decoy`;
}
export function prepareSubstitution(actor){return {...actor,substitutionPrepared:{...substitutionChoice(actor.substitutionChoice),expiresAt:Number(actor.conditionTurn||0)+1}};}
export function expireAcademyPreparations(actor){
 const turn=Number(actor.conditionTurn||0);
 if(!actor.cloneDecoy&&!actor.substitutionPrepared&&!actor.disguise)return actor;
 return {...actor,disguise:actor.disguise&&turn<actor.disguise.expiresAt?actor.disguise:null,cloneDecoy:actor.cloneDecoy&&turn<actor.cloneDecoy.expiresAt?actor.cloneDecoy:null,substitutionPrepared:actor.substitutionPrepared&&turn<actor.substitutionPrepared.expiresAt?actor.substitutionPrepared:null};
}
export const isAreaAttack=action=>action?.area===true||action?.tags?.includes('AoE');
// One call per target for an entire attack sequence, before accuracy.
export function cloneDiversionChance(target,observer) {
 const decoy=target?.cloneDecoy;
 if(!decoy)return 0;
 const base=decoy.baseChance??50;
 if(!Number.isFinite(decoy.strength))return base;
 const difference=decoy.strength-Number(observer?.stats?.Perception??50);
 return Math.round(Math.max(5,Math.min(85,base+.25*difference)));
}
export function divertToClone(target,action,roll=Math.random,observer){
 if(!target.cloneDecoy)return {target,diverted:false};
 if(isAreaAttack(action))return {target:{...target,cloneDecoy:null},diverted:false,clearedByArea:true};
 if(roll()*100<cloneDiversionChance(target,observer))return {target:{...target,cloneDecoy:null},diverted:true};
 return {target,diverted:false};
}
// Incoming damage is already rolled and mitigated; no RNG at the trigger.
export function substituteHit(target,action,damage,{critical=false}={}){
 const armed=target.substitutionPrepared;
 if(!armed||damage<=0||action?.inescapable)return {target,escaped:false};
 const trigger=armed.mode==='next'||armed.mode==='fatal'&&damage>=target.hp||
  armed.mode==='heavy'&&damage>=Math.ceil(target.maxHp*armed.percent/100)||
  armed.mode==='critical-heavy'&&(critical||action?.tags?.includes('Heavy'));
 return trigger?{target:{...target,substitutionPrepared:null},escaped:true}:{target,escaped:false};
}
export function guardDamage(target,action,damage){
 const breaksGuard=(action?.id==='guard-break'||action?.bypassOrdinaryGuard)&&(!target.guardSource||target.guardSource==='guard');
 if(!target.guarding||breaksGuard)return damage;
 const ordinary=(!target.guardSource||target.guardSource==='guard')&&!target.relationshipCover;
 const ignore=ordinary?Math.max(0,Math.min(1,Number(action?.ordinaryMitigationIgnore||0))):0;
 let reduced=ignore?damage*(1-(.5+(target.training?.guardReduction||0))*(1-ignore)):damage*(.5-(target.training?.guardReduction||0));
 if(target.relationshipCover)reduced*=Math.max(.3,Math.min(.5,Number(target.relationshipCover.multiplier||.5)))/.5;
 return reduced;
}
export function academyDefenseSummary(actor){
 return [actor?.cloneDecoy?`Clone: ${actor.cloneDecoy.baseChance??50}% base diversion; area attacks bypass it`:null,actor?.substitutionPrepared?`Substitution armed: ${substitutionLabel(actor,actor.substitutionPrepared)}; expires next own turn`:null].filter(Boolean).join(' · ');
}

