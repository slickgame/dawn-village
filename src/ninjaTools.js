import {STORAGE_DRAW,ARSENAL_ATTACKS} from './arsenalCatalogue.js';
import {CHAKRA_BLADE_CATALOGUE} from './chakraBladeTechniques.js';
import {WAR_FAN_CATALOGUE} from './warFanTechniques.js';
import {CHAIN_CATALOGUE} from './chainTechniques.js';
import {SWORD_CATALOGUE,READY_SWORD} from './swordTechniques.js';
import {STAFF_CATALOGUE} from './staffTechniques.js';
import {EXPLOSIVE_TAG_KUNAI} from './tagKunaiCatalogue.js';
import {KUNAI_CATALOGUE} from './kunaiTechniques.js';
import {ricochetPath} from './ricochet.js';
import {validSenbonChoices} from './senbonTechniques.js';
import {SENBON_CATALOGUE} from './senbonTechniques.js';
import {SHURIKEN_CATALOGUE} from './shurikenTechniques.js';
import {sealE as E} from './sealing.js';
import {compatibleProjectile} from './canonicalWeaponArts.js';
import {wireTripLineBoundary} from './toolFields.js';
import {combatFamiliarityForThrowingTool, projectJoninThrowingCombatFamiliarity} from './throwingFamiliarity.js';
const base={category:'Weapon Arts',type:'Ninja Tools',branch:'Shared Fieldcraft',cost:0,handSigns:0,combatUsable:true,toolsSpecialty:true,targetType:'enemy',pose:'attack',formula:'weapon'};
export const TOOL_CATALOGUE=[
 {...base,id:'weapon-feint',sourceId:'PLN-TOOL-001',label:'Weapon Feint',rank:'D',tp:1,cooldown:1,basePower:6,accuracyBase:92,tags:['Weapon Arts','Contact'],canonicalWeapon:true,description:'Equipped contact weapon: landed hit opens the target to the next allied weapon attack, +10 Accuracy. Attempt consumes it, hit or miss; refreshes, expires after2 target turns.'},
 {...base,id:'flash-bomb-burst',sourceId:'PLN-TOOL-005',label:'Flash Bomb Burst',rank:'C',tp:2,cooldown:3,basePower:0,accuracyBase:70,effect:'tool-flash',ownedMaterial:true,material:'flash-bomb',bandTargets:true,maxTargets:3,area:true,revealing:true,tags:['Ninja Tools','Area','Ranged'],description:'Spend one personally packed, ready Flash Bomb. Select1–3 enemies in one band: independent70-base exposure checks; Accuracy −15 for1 target turn. No damage.'}
];
TOOL_CATALOGUE.push(
 {...base,id:'quick-swap',sourceId:'PLN-TOOL-004',label:'Quick Swap',rank:'C',tp:2,cooldown:1,basePower:0,targetType:'self',formula:'support',effect:'quick-swap',tags:['Ninja Tools','Utility'],description:'Choose another personally ready-carried Priority Weapon. Swap without consuming the main action, once per own turn; not a reaction. No free ammunition or item use.'},
 {...base,id:'smoke-screen',sourceId:'PLN-TOOL-002',label:'Smoke Screen',rank:'D',tp:1,cooldown:2,basePower:0,targetType:'self',formula:'support',effect:'tool-smoke',material:'smoke-bomb',ownedMaterial:true,tags:['Ninja Tools','Field'],description:'Spend one personally packed ready Smoke Bomb. Choose a side and band: direct attacks into it suffer−10 Accuracy for2 own turns unless ignoring smoke. Breaks direct observation; never grants Hidden automatically.'},
 {...base,id:'caltrop-scatter',sourceId:'PLN-TOOL-003',label:'Caltrop Scatter',rank:'D',tp:1,cooldown:2,basePower:0,targetType:'self',formula:'support',effect:'tool-caltrops',material:'caltrop-pouch',ownedMaterial:true,tags:['Ninja Tools','Field'],description:'Spend one personally packed ready Caltrop Pouch. Enemy band for2 own turns: first entry per target turn deals Item Force Power4 and60-base Slow−20% for1 target turn. Voluntary and forced entries count.'}
);
TOOL_CATALOGUE.push(
 {...base,id:'layered-trapline',sourceId:'PLN-TOOL-006',label:'Layered Trapline',rank:'B',tp:3,cooldown:3,basePower:0,targetType:'self',formula:'support',effect:'tool-trapline',tags:['Ninja Tools','Field'],description:'Spend1 wire charge and2 anchors: one segment on each legal enemy formation boundary. Each triggers once: Delay15 and Slow−20% for1 target turn. Optional tag on one selected segment adds Item Force20. Lasts3 own turns.'},
 {...base,id:'kill-zone',sourceId:'PLN-TOOL-007',label:'Kill Zone',rank:'A',tp:5,requires:'layered-trapline',cooldown:0,oncePerEncounter:true,basePower:0,targetType:'self',formula:'support',effect:'tool-kill-zone',tags:['Ninja Tools','Field'],description:'Once/encounter. Spend1 wire,2 anchors,2 Explosive Tags and1 caltrop pouch. Chosen enemy band:2 total entry triggers, each Item Force20, Delay15 and Slow−20% for1 target turn. Lasts3 own turns.'}
);
export const trapMove=m=>['tool-trapline','tool-kill-zone'].includes(m?.effect);
export const trapSupplies=(a,m)=>trapMove(m)?{'wire-charge':1,'anchor-tool':2,...(m.effect==='tool-kill-zone'?{'explosive-tag':2,'caltrop-pouch':1}:a?.trapTagChoice==='Front-Mid'||a?.trapTagChoice==='Mid-Back'?{'explosive-tag':1}:{})}:{};
TOOL_CATALOGUE.push({...base,id:'smoke-withdrawal',sourceId:'PLN-TOOL-008',label:'Smoke Withdrawal',rank:'C',tp:2,cooldown:2,basePower:0,targetType:'ally',formula:'support',effect:'smoke-withdrawal',material:'smoke-bomb',ownedMaterial:true,tags:['Ninja Tools','Utility'],description:'Consume one personally packed Smoke Bomb. Shift self or one willing living ally one band toward Back without Formation Shift recovery, then smoke the destination through the end of your next turn. Direct incoming attacks suffer−10 Accuracy unless ignoring smoke. Normal movement limits and hazards apply.'});
TOOL_CATALOGUE.push(STORAGE_DRAW,...ARSENAL_ATTACKS,...CHAKRA_BLADE_CATALOGUE,...WAR_FAN_CATALOGUE,...CHAIN_CATALOGUE,...SWORD_CATALOGUE,...STAFF_CATALOGUE,...SHURIKEN_CATALOGUE,...SENBON_CATALOGUE,...KUNAI_CATALOGUE,EXPLOSIVE_TAG_KUNAI);
export const TOOL_ACTIONS=Object.fromEntries(TOOL_CATALOGUE.map(a=>[a.label,a]));
TOOL_ACTIONS['Ready Sword']=READY_SWORD;
const contactWeapons=['Sword','Staff','Kunai','Chain & Sickle','War Fan','Chakra Blades'];
export const feintWeapon=a=>contactWeapons.find(w=>a?.equipment?.includes(w));
export function weaponScore(actor) {
  const weapon = feintWeapon(actor);
  const skill = weapon === 'Sword' ? 'Blade' : weapon;
  const explicit = actor?.weaponFamiliarities?.[skill];
  const jonin = actor?.jonin;
  const fallback = jonin?.priorityWeapons?.includes(weapon) ? 92
    : jonin?.creationVersion === 1 ? jonin.specialty === 'Ninja Tools' ? 82 : 70
      : actor?.tool ?? 50;
  const base = Number(explicit ?? actor?.sourceStudent?.hidden?.toolFamiliarity?.[skill] ?? jonin?.toolFamiliarity?.[skill] ?? fallback);
  return explicit == null && jonin
    ? projectJoninThrowingCombatFamiliarity(jonin, skill, base)
    : combatFamiliarityForThrowingTool(skill, base);
}
export const feintPower=a=>6*(1+E(a?.stats?.Strength)/100)*(1+.004*E(weaponScore(a)));
// Working execution/awareness bridge. Authored base and magnitude are unchanged.
export const feintAccuracy=(a,t)=>92+.15*((E(a.stats?.Agility)+E(a.stats?.Perception))/2-E(t.stats?.Agility));
export const flashChance=(a,t)=>t?.flashImmune?0:Math.max(10,Math.min(95,70+.25*(.4*E(a.stats?.Agility)+.3*E(a.stats?.Perception)+.3*E(a.tool)-(.5*E(t.stats?.Perception)+.5*E(t.stats?.Resolve)))));
export const weaponOpeningApplies=(a,t,move)=>move?.basePower>0&&move.formula==='weapon'&&t?.conditions?.['weapon-opening']?.remaining>0&&t.conditions['weapon-opening'].callerSide===a.side&&t.side!==a.side;
export const readyOwnedCount=(s,a,id)=>Math.min(Number(s?.inventory?.[id]||0),Number(s?.carriedPacks?.[a?.id]?.[id]||0)+Number(s?.storageAccess?.containers?.[a?.id]?.retrieved?.[id]||0));
export const readyFlashCount=(s,a)=>readyOwnedCount(s,a,'flash-bomb');
function earnedTargetPracticeAction(actor, move) {
  if (!['kunai-fan', 'ricochet-shuriken'].includes(move?.id)) return false;
  const known = actor?.jonin?.knownTechniques ?? actor?.sourceStudent?.visible?.techniques;
  const sources = actor?.jonin?.techniqueSources ?? actor?.sourceStudent?.development?.techniqueSources;
  const records = sources?.[move.label];
  return Boolean(known?.includes(move.label) && Array.isArray(records) && records.some(record => record?.note === 'Target Practice'));
}
export function toolsReason(s,a,move){
 if(move?.projectileChoices&&!compatibleProjectile(a,move))return 'Requires an equipped Kunai or Shuriken.';
 if(move?.effect==='wire-snare-field'&&s&&!wireTripLineBoundary(s,a,move))return 'Choose an open enemy formation boundary.';
 if((move?.wireBind||move?.effect==='wire-snare-field')&&move.requires&&!a.actions?.some(x=>x.id===move.requires))return 'Requires the basic Kunai Throw.';
 if(move?.projectileChoices&&move.requiresAny&&!move.requiresAny.some(id=>a.actions?.some(x=>x.id===id)))return 'Requires a basic equipped throwing technique.';
 if(move?.chakraBlade&&move.requires&&!a.actions?.some(x=>x.id===move.requires))return 'Requires learned Chakra Blades predecessor.';
 if(move?.passive)return 'Passive while its equipment and training requirements are met.';
 if(move?.fanDeflection)return 'Automatic reaction against an eligible incoming physical projectile.';
 if(move?.requiredAffinity&&a?.affinity!==move.requiredAffinity)return `Requires ${move.requiredAffinity} affinity.`;
 if(move?.fanWind&&move.requires&&!a.actions?.some(x=>x.id===move.requires))return 'Requires learned War Fan predecessor.';
 if(move?.requiresAll&&!move.requiresAll.every(id=>a.actions?.some(x=>x.id===id)))return 'Requires all learned prerequisite techniques.';
 if(move?.chainSequence&&move.requires&&!a.actions?.some(x=>x.id===move.requires))return 'Requires learned Drag and Reap.';
 if(move?.reactionOnly&&!move.counterattack)return 'Automatic reaction after a successful deflection or evasion.';
 if(['counter-throw','adaptive-kunai-form'].includes(move?.id)&&move.requires&&!a.actions?.some(x=>x.id===move.requires))return `Requires learned ${move.requires}.`;
 if(move?.senbonDisruption&&move.requires&&!a.actions?.some(x=>x.id===move.requires))return `Requires learned ${move.requires}.`;
 if(!validSenbonChoices(a,move))return 'Choose the required distinct Senbon disruptions before attacking.';
 if(move?.requiresNinjutsu&&!([a?.jonin?.primary,a?.jonin?.secondary].includes('Ninjutsu')||a?.sourceStudent&&Number(a.disciplines?.Ninjutsu)>=35))return 'Requires Ninjutsu access/fundamentals.';
 if(move?.ricochet&&s&&!s.combatants.some(t=>t.hp>0&&ricochetPath(s,a,t)))return 'No valid hard-surface ricochet path.';
 // The starter catalogue, combat discovery and Target Practice are independent paths.
 const earnedStudentFan=move?.id==='kunai-fan'&&a?.sourceStudent?.visible?.techniques?.includes('Kunai Fan')&&Number(a.sourceStudent.hidden?.toolFamiliarity?.Kunai||0)>=55;
 if(move?.requiredPriority&&!earnedStudentFan&&!earnedTargetPracticeAction(a,move)&&!(a?.jonin?.priorityWeapons||a?.sourceStudent?.priorityWeapons||[]).includes(move.requiredPriority))return `Requires ${move.requiredPriority} as a Priority Weapon.`;
 if(trapMove(move)&&s){for(const [id,n]of Object.entries(trapSupplies(a,move)))if(readyOwnedCount(s,a,id)<n)return `Requires your own packed, ready ${n} ${id}.`;if(move.effect==='tool-trapline'&&(s.formationBlockedBoundaries||[]).some(b=>b.blocked!==false&&(!b.side||b.side!==a.side)&&['Front','Mid','Back'].includes(b.from)&&['Front','Mid','Back'].includes(b.to)&&b.from!==b.to))return 'Both enemy formation boundaries must be legal.';}
 if(move?.id==='weapon-feint'&&!feintWeapon(a))return 'Requires a compatible equipped contact weapon.';
 if(move?.ownedMaterial&&s&&readyOwnedCount(s,a,move.material)<(move.materialCount||1))return `Requires your own packed, ready ${move.materialCount||1} ${move.material}.`;
 return null;
}
export function spendOwnedMaterial(state,actorId,id,count=1){
 const next={...state,carriedPacks:structuredClone(state.carriedPacks||{}),storageAccess:state.storageAccess?structuredClone(state.storageAccess):undefined};
 const box=next.storageAccess?.containers?.[actorId];
 const retrieved=Math.min(count,Number(box?.retrieved?.[id]||0)),packed=count-retrieved;
 if(retrieved)box.retrieved[id]-=retrieved;
 if(packed){
  next.carriedPacks[actorId][id]-=packed;
  if(next.storageAccess)next.storageAccess.initialReady[id]=Math.max(0,Number(next.storageAccess.initialReady[id]||0)-packed);
 }
 return next;
}
export const spendFlashOwnership=(state,actorId)=>spendOwnedMaterial(state,actorId,'flash-bomb');

export function spendTrapSupplies(state,actor,move){
 let next=state;for(const [id,n]of Object.entries(trapSupplies(actor,move)))for(let i=0;i<n;i++){next=spendOwnedMaterial(next,actor.id,id);next={...next,inventory:{...next.inventory,[id]:next.inventory[id]-1}};}return next;
}
