import {cleanPuppetEffects,puppetConscious} from './puppetEffects.js';
import {formationBandOf,formationMovementBlocked} from './formation.js';
import {windPath} from './windMovement.js';
import {effectiveValue} from './medicalMath.js';
export const puppetId=owner=>`puppet:${owner.id}`;
export const activePuppet=(state,owner)=>(state?.combatants||[]).find(a=>a.kind==='puppet'&&a.ownerId===owner?.id&&a.hp>0);
export const puppetScore=a=>Number(a?.puppetryProficiency??a?.jonin?.puppetryProficiency??0);
export const newPuppet=()=>({itemId:'field-training-puppet',integrity:50,maxIntegrity:50,broken:false});
const base={category:'Puppetry',type:'Puppetry',tab:'Puppetry',menu:'Fight',branch:'Control',element:null,formula:'support',pose:'ninjutsu',tags:['Puppetry'],combatUsable:true,runtimeReady:true,requiredEquipment:[],basePower:0,accuracyBase:100,targetType:'self'};
const row=(id,source,label,rank,tp,cost,signs,cd,effect,description,extras={})=>({...base,id,sourceId:source,label,rank,tp,cost,handSigns:signs,cooldown:cd,effect,description,minimumPuppetry:({D:20,C:35,B:50,A:65})[rank]||20,prerequisiteText:tp?`Puppetry specialty; ${extras.requires?extras.requires.split('-').map(w=>w[0].toUpperCase()+w.slice(1)).join(' '):'Puppet Deployment'}; Puppetry ${({D:20,C:35,B:50,A:65})[rank]||20}`:'Puppetry specialty; owned Field Training Puppet',...(tp?{requires:'puppet-deployment'}:{}),...extras});
export const PUPPET_CATALOGUE=[
 row('puppet-deployment','PLN-PUP-001','Puppet Deployment','D',0,4,2,0,'puppet-deploy','Deploy your carried intact puppet in your band. Uses your action; puppet has no independent turn. Upkeep 2 Chakra each subsequent owner turn.'),
 row('puppet-strike','PLN-PUP-002','Puppet Strike','E',0,0,0,0,'puppet-attack','Contact strike from puppet band. Owner action; Control/Puppetry damage, ordinary physical defenses.',{basePower:12,accuracyBase:88,targetType:'enemy',formula:'taijutsu',tags:['Puppetry','Contact'],puppetCommand:true}),
 row('threaded-step','PLN-PUP-010','Threaded Step','D',1,3,1,1,'puppet-step','Move puppet one adjacent band; owner stays. Bind, Anchored and boundaries apply. No attack or gauge advance.',{puppetCommand:true}),
 row('puppet-brace','PLN-PUP-011','Puppet Brace','D',1,4,1,2,'puppet-brace','Puppet takes 20% less direct physical damage for two owner turns. Strongest equivalent reduction wins.',{puppetCommand:true}),
 row('hooking-arm','PLN-PUP-012','Hooking Arm','D',1,3,1,1,'puppet-attack','Light puppet contact hit; positive HP damage enables 45% base physical Slow contest, -10% gauge gain for one target turn.',{basePower:8,accuracyBase:90,targetType:'enemy',formula:'taijutsu',tags:['Puppetry','Contact'],puppetCommand:true,positiveDamageRider:true,debuffSource:'physical',debuff:{label:'Slow',baseChance:45,options:{turns:1,power:.1}}}),
 row('needle-chamber','PLN-PUP-020','Needle Chamber','C',2,5,2,2,'puppet-attack','Spend 3 packed senbon: three needles, total Power20; one hit check per needle. Coating gets at most one check on first positive hit.',{basePower:20,accuracyBase:86,targetType:'enemy',formula:'weapon',tags:['Puppetry','Ranged'],puppetCommand:true,hitCount:3,material:'packed-senbon',materialCount:3}),
 row('pincer-assault','PLN-PUP-021','Pincer Assault','C',2,6,2,2,'puppet-attack','Two puppet contact strikes, total Power26; one hit check per strike. One owner action.',{basePower:26,accuracyBase:88,targetType:'enemy',formula:'taijutsu',tags:['Puppetry','Contact'],puppetCommand:true,hitCount:2}),
 row('field-rigging','PLN-PUP-022','Field Rigging','C',2,4,2,3,'puppet-repair','Consume one packed Puppet Repair Kit; restore20 Integrity to active unbroken puppet. Cannot revive a broken puppet.',{puppetCommand:true,material:'puppet-repair-kit'}),
 row('binding-frame','PLN-PUP-030','Binding Frame','B',3,10,4,3,'puppet-attack','Power10 contact; positive HP damage enables one 60% base physical Bind contest. Movement only, one target turn; Large/Giant immune. Source break and escape end Bind.',{basePower:10,accuracyBase:84,targetType:'enemy',formula:'taijutsu',tags:['Puppetry','Contact'],puppetCommand:true,puppetBind:true,requires:'hooking-arm'}),
 row('shelter-frame','PLN-PUP-031','Shelter Frame','B',3,10,3,3,'puppet-shelter','Same puppet-band conscious ally: next landed direct single-target attack redirects 50% post-defense damage to Integrity, rounded up, without second mitigation. Until next owner turn; stronger redirects win.',{puppetCommand:true,targetType:'ally',requires:'puppet-brace'}),
 row('spiral-combination','PLN-PUP-032','Spiral Combination','B',3,10,3,3,'puppet-attack','Four puppet contact strikes, total Power32, accuracy87 per strike. One action; no automatic Bind.',{basePower:32,accuracyBase:87,targetType:'enemy',formula:'taijutsu',tags:['Puppetry','Contact'],puppetCommand:true,hitCount:4,requires:'pincer-assault'}),
 row('grand-needle-array','PLN-PUP-040','Grand Needle Array','A',5,18,6,4,'puppet-attack','Spend six packed senbon for one volley against 1–3 enemies in one band: Power22 and one hit check each. Incompatible with coatings.',{basePower:22,accuracyBase:85,targetType:'enemy',formula:'weapon',tags:['Puppetry','Ranged','AoE'],puppetCommand:true,bandTargets:true,area:true,maxTargets:3,material:'packed-senbon',materialCount:6,requires:'needle-chamber'}),
 row('fortress-frame','PLN-PUP-041','Fortress Frame','A',5,20,6,4,'puppet-fortress','Select 1–3 conscious allies in the puppet band:28 non-additive Barrier each for2 recipient turns. Ends on recall, break or owner incapacity.',{puppetCommand:true,targetType:'ally',friendlyBand:true,puppetFriendlyBand:true,bandTargets:true,maxTargets:3,barrierValue:28,requires:'shelter-frame'})
];
export const PUPPET_RECALL={...base,id:'puppet-recall',label:'Recall Puppet',rank:'E',tp:0,cost:0,handSigns:0,cooldown:0,effect:'puppet-recall',puppetCommand:true,description:'Recall the active puppet. Uses owner action. Integrity and owner cooldowns are retained.'};
export const PUPPET_ACTIONS=Object.fromEntries([...PUPPET_CATALOGUE,PUPPET_RECALL].map(a=>[a.label,a]));
export function puppetStepPlan(state,owner,action={}){const p=activePuppet(state,owner);if(!p||formationMovementBlocked(p)||p.anchored||p.conditions?.anchored?.remaining>0)return null;const to=action.committedPuppetBand||owner.puppetBandChoice||(formationBandOf(p)==='Front'?'Mid':'Front');const path=windPath(state,p,to);return path?.length===1?{to}:null;}
export function puppetReason(state,owner,action){
 if(!action?.effect?.startsWith('puppet-'))return null;
 const item=owner?.puppetState;if(!item||!puppetConscious(owner))return 'Requires an owned, carried puppet and conscious owner.';
 const p=activePuppet(state,owner);
 if(action.effect==='puppet-deploy')return p?'One puppet is already active.':item.integrity<=0||item.broken?'Puppet is broken; repair outside combat.':item.controlLost?'Control was lost; cannot redeploy this battle.':state?.summonState?.activeSummonId?'Recall the summon before deploying a puppet.':null;
 if(!p)return 'Deploy an intact puppet first.';
 if(action.committedPuppetOrigin&&action.committedPuppetOrigin!==formationBandOf(p))return 'Puppet left the committed command band.';
 if(action.committedPuppetId&&action.committedPuppetId!==p.id)return 'Committed puppet is no longer controlled.';
 if(action.targetType==='enemy'&&!action.tags?.includes('Ranged')&&formationBandOf(p)!=='Front'&&(formationMovementBlocked(p)||p.anchored||p.conditions?.anchored?.remaining>0||!windPath(state,p,'Front')))return 'Puppet contact approach is blocked.';
 if(action.effect==='puppet-step'&&!puppetStepPlan(state,owner,action))return 'Choose one legal adjacent puppet band.';
 if(action.puppetAmmo&&!action.puppetAmmoPaid&&Number(owner.supplies?.Senbon||0)<action.puppetAmmo)return `Requires ${action.puppetAmmo} packed senbon.`;
 if(action.effect==='puppet-repair'&&p.hp>=p.maxHp)return 'Puppet Integrity is already full.';
 return null;
}
export function puppetActor(owner){const item=owner.puppetState;return {id:puppetId(owner),ownerId:owner.id,side:owner.side,kind:'puppet',name:'Field Training Puppet',role:'Puppet · Integrity',hp:item.integrity,maxHp:50,chakra:0,maxChakra:0,stats:{...owner.stats},disciplines:{...owner.disciplines},tool:puppetScore(owner),training:{...owner.training},equipment:[],supplies:{},actions:[],conditions:{},formationBand:formationBandOf(owner),pose:'idle',artificial:true,noIndependentTurn:true};}
export function normalizePuppets(input){
 if(!input?.combatants?.some(a=>a.puppetState||a.kind==='puppet'))return input;
 const state={...input,combatants:input.combatants.map(a=>({...a}))};
 for(const owner of state.combatants.filter(a=>a.puppetState)){
  const p=state.combatants.find(a=>a.kind==='puppet'&&a.ownerId===owner.id);
  if(!p){if(owner.casting?.rolledAction?.puppetCommand){owner.casting=null;owner.reservedChakra=0;}continue;}
  owner.puppetState={...owner.puppetState,integrity:Math.max(0,p.hp),broken:p.hp<=0,deployed:true,band:p.formationBand,modulePayload:{...(p.moduleCoatings||{})}};
  p.ownerTurn=Number(owner.conditionTurn||0);
  p.stats={...owner.stats};p.training={...owner.training};
  if(p.hp<=0||!puppetConscious(owner)||state.winner||owner.puppetState.controlLost){
   owner.puppetState={...owner.puppetState,deployed:false,controlLost:!state.winner&&(p.hp<=0||!puppetConscious(owner)||owner.puppetState.controlLost),modulePayload:null};
   if(owner.casting?.rolledAction?.puppetCommand){owner.casting=null;owner.reservedChakra=0;}
   state.combatants=state.combatants.filter(a=>a.id!==p.id);
  }
 }
 cleanPuppetEffects(state.combatants);
 return state;
}
export function puppetTurnStart(input,ownerId){
 let state=normalizePuppets(input);const owner=state.combatants.find(a=>a.id===ownerId),p=activePuppet(state,owner);if(!p)return state;
 const token=Number(owner.conditionTurn||0);for(const a of state.combatants){if(a.puppetShelter?.ownerId===owner.id&&token>Number(a.puppetShelter.armedAt||0))a.puppetShelter=null;}if(owner.puppetState.upkeepTurn===token)return state;
 const loss=owner.chakra<2;
 state={...state,combatants:state.combatants.map(a=>a.id===owner.id?{...a,chakra:loss?a.chakra:a.chakra-2,puppetState:{...a.puppetState,upkeepTurn:token,controlLost:loss}}:a.id===p.id?{...a,braceTurns:Math.max(0,Number(a.braceTurns||0)-1),moduleCoatings:Object.fromEntries(Object.entries(a.moduleCoatings||{}).map(([k,c])=>[k,token<=Number(c.armedAt||0)?c:c.remaining>1?{...c,remaining:c.remaining-1}:null]).filter(([,c])=>c)),conditions:Object.fromEntries(Object.entries(a.conditions||{}).filter(([,v])=>v.remaining>1).map(([k,v])=>[k,{...v,remaining:v.remaining-1}]))}:a),log:[...(state.log||[]),loss?'Puppet control ends: insufficient upkeep Chakra.':'Puppet upkeep: 2 Chakra.'].slice(-18)};
 return normalizePuppets(state);
}
export const puppetAttackValue=(a,action)=>action.basePower*(1+effectiveValue(a.stats?.Control)/100)*(1+.004*effectiveValue(puppetScore(a)));
export function puppetPhysicalReduction(target,action){return target.kind==='puppet'&&target.braceTurns>0&&['taijutsu','weapon'].includes(action.formula)?Math.max(.2,Number(target.conditions?.['defense-up']?.power||0)):0;}
export function persistentPuppet(owner,state=null){const p=activePuppet(state,owner);return owner?.puppetState?{itemId:owner.puppetState.itemId,maxIntegrity:50,integrity:p?Math.max(0,p.hp):owner.puppetState.integrity,broken:p?p.hp<=0:owner.puppetState.broken}:null;}
