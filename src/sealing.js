const base={category:'Sealing Arts',type:'Sealing Arts',tab:'Sealing Arts',menu:'Fight',element:null,formula:'support',pose:'ninjutsu',tags:['Sealing','Support'],combatUsable:true,runtimeReady:true,requiredEquipment:[],basePower:0,accuracyBase:100};
export const SEALING_CATALOGUE=[
 {...base,id:'storage-seal',sourceId:'FUU-001',label:'Storage Seal',branch:'Storage',rank:'D',tp:1,cost:2,handSigns:1,cooldown:0,targetType:'self',effect:'sealing-storage',combatUsable:false,storageFraction:.2,description:'Mission Supplies: separate sealed storage equal to20% normal capacity. Pay2 Chakra at departure if used. Real packed stock; saved contents; no ordinary slots used.'},
 {...base,id:'expanded-storage-seal',sourceId:'FUU-010',label:'Expanded Storage Seal',branch:'Storage',rank:'C',tp:2,cost:5,handSigns:0,cooldown:0,targetType:'self',effect:'sealing-storage',combatUsable:false,storageFraction:.4,requires:'storage-seal',description:'Replaces Storage Seal allowance with40% normal capacity; does not add both. Pay5 Chakra at departure if used. Real packed stock; saved contents.'},
 {...base,id:'minor-barrier-seal',sourceId:'FUU-002',label:'Minor Barrier Seal',branch:'Barrier',rank:'D',tp:1,cost:5,handSigns:2,cooldown:2,targetType:'ally',effect:'sealing-barrier',barrierValue:18,barrierTurns:1,description:'Self or one ally:18 non-additive Barrier until broken or the recipient completes their next turn.'},
 {...base,id:'barrier-seal',sourceId:'FUU-011',label:'Barrier Seal',branch:'Barrier',rank:'C',tp:2,cost:9,handSigns:3,cooldown:2,targetType:'ally',effect:'sealing-barrier',barrierValue:32,barrierTurns:2,requires:'minor-barrier-seal',description:'Self or one ally:32 non-additive Barrier until broken or2 recipient own turns. Each barrier contribution retains its own expiry.'}
];
SEALING_CATALOGUE.push(
 {...base,id:'hindering-seal',sourceId:'FUU-003',label:'Hindering Seal',branch:'Control',rank:'D',tp:1,cost:4,handSigns:2,cooldown:2,targetType:'enemy',effect:'sealing-status',revealing:true,accuracyBase:80,sealCondition:'sealing-slow',sealPower:.1,description:'80 base application chance; no HP damage. Slow I:turn-gauge gain -10% for2 target turns. Strongest Slow only; does not change raw Agility.'},
 {...base,id:'disrupting-seal',sourceId:'FUU-004',label:'Disrupting Seal',branch:'Debuff',rank:'D',tp:1,cost:5,handSigns:2,cooldown:2,targetType:'enemy',effect:'sealing-status',revealing:true,accuracyBase:80,sealCondition:'sealing-accuracy-down',sealPower:5,description:'80 base application chance; no HP damage. Accuracy Down I:-5 Accuracy for2 target turns. Strongest accuracy penalty only.'},
 {...base,id:'dulling-seal',sourceId:'FUU-005',label:'Dulling Seal',branch:'Debuff',rank:'D',tp:1,cost:5,handSigns:2,cooldown:2,targetType:'enemy',effect:'sealing-status',revealing:true,accuracyBase:80,sealCondition:'sealing-damage-down',sealPower:.1,description:'80 base application chance; no HP damage. Attack Down I:-10% outgoing HP damage for2 target turns. Strongest Attack Down only; healing unchanged.'},
 {...base,id:'fortifying-seal',sourceId:'FUU-006',label:'Fortifying Seal',branch:'Support',rank:'D',tp:1,cost:5,handSigns:2,cooldown:2,targetType:'ally',effect:'sealing-fortify',sealCondition:'sealing-defense-up',sealPower:.1,description:'Self or ally:Defense Up I,10% less incoming physical HP damage for2 recipient turns. Strongest Defense Up only; no elemental/genjutsu protection.'}
);
SEALING_CATALOGUE.push(
 {...base,id:'chakra-drag-seal',sourceId:'FUU-007',label:'Chakra Drag Seal',branch:'Anti-Jutsu',rank:'D',tp:1,cost:5,handSigns:2,cooldown:2,targetType:'enemy',effect:'sealing-status',revealing:true,accuracyBase:80,sealCondition:'sealing-chakra-drag',sealPower:.1,description:'80 base application chance; no HP damage. Chakra-costing techniques cost10% more for2 target turns. Strongest strain only.'},
 {...base,id:'chakra-friction-seal',sourceId:'FUU-013',label:'Chakra Friction Seal',branch:'Anti-Jutsu',rank:'C',tp:2,cost:7,handSigns:2,cooldown:2,targetType:'enemy',effect:'sealing-status',revealing:true,accuracyBase:78,sealCondition:'sealing-chakra-friction',sealPower:.15,requires:'chakra-drag-seal',description:'78 base application chance; no HP damage. Chakra-costing techniques cost15% more for2 target turns. Strongest strain only; replaces Drag magnitude.'},
 {...base,id:'weakening-seal',sourceId:'FUU-014',label:'Weakening Seal',branch:'Debuff',rank:'C',tp:2,cost:7,handSigns:2,cooldown:2,targetType:'enemy',effect:'sealing-status',revealing:true,accuracyBase:75,sealCondition:'sealing-weakening',sealPower:.2,requires:'dulling-seal',description:'75 base application chance; no HP damage. Attack Down II:20% less outgoing HP damage for2 target turns. Strongest Attack Down only.'}
);
SEALING_CATALOGUE.push(
 {...base,id:'repulsion-seal',sourceId:'FUU-008',label:'Repulsion Seal',branch:'Control',rank:'D',tp:1,cost:4,handSigns:2,cooldown:2,targetType:'enemy',effect:'sealing-status',revealing:true,accuracyBase:75,sealDirection:'Back',description:'75 base application; no HP damage. Push one band toward Back; if displacement cannot resolve, Delay10 instead.'},
 {...base,id:'attraction-seal',sourceId:'FUU-023',label:'Attraction Seal',branch:'Control',rank:'D',tp:1,cost:4,handSigns:2,cooldown:2,targetType:'enemy',effect:'sealing-status',revealing:true,accuracyBase:75,sealDirection:'Front',description:'75 base application; no HP damage. Pull one band toward Front; if displacement cannot resolve, Delay10 instead.'},
 {...base,id:'binding-seal',sourceId:'FUU-012',label:'Binding Seal',branch:'Control',rank:'C',tp:2,cost:8,handSigns:3,cooldown:2,targetType:'enemy',effect:'sealing-status',revealing:true,accuracyBase:75,sealCondition:'sealing-bind',sealTurns:1,description:'75 base application; no HP damage. Bind blocks voluntary formation shifts and contact auto-advance for1 target turn. Does not cancel ranged actions or hostile displacement.'},
 {...base,id:'anchoring-seal',sourceId:'FUU-024',label:'Anchoring Seal',branch:'Support',rank:'D',tp:1,cost:5,handSigns:2,cooldown:2,targetType:'ally',effect:'sealing-anchor',description:'Self or ally:ignore the first hostile Push/Pull/forced shift that would move you.2 target turns or until triggered. Voluntary shifts remain legal.'}
);
SEALING_CATALOGUE.push({...base,id:'chakra-reserve-seal',sourceId:'FUU-009',label:'Chakra Reserve Seal',branch:'Resource',rank:'D',tp:1,cost:0,handSigns:0,cooldown:0,targetType:'self',effect:'sealing-reserve',description:'Prepare up to10 of your own Chakra in Supplies with a Reserve Seal. Available Max Chakra falls by the stored amount. Release once during the mission; no free Chakra or automatic preparation.'});
SEALING_CATALOGUE.push(
 {...base,id:'chakra-suppression-seal',sourceId:'FUU-015',label:'Chakra Suppression Seal',branch:'Anti-Jutsu',rank:'B',tp:3,cost:12,handSigns:3,cooldown:3,targetType:'enemy',effect:'sealing-status',revealing:true,accuracyBase:68,sealCondition:'sealing-suppression',sealPower:.25,requires:'chakra-friction-seal',description:'Seal Control vs Chakra Stability.2 target turns:Chakra costs +25%; chakra-derived damage/healing/new barriers ×0.90. Strongest strain only.'},
 {...base,id:'element-dampening-seal',sourceId:'FUU-016',label:'Element Dampening Seal',branch:'Defense',rank:'B',tp:3,cost:14,handSigns:4,cooldown:3,targetType:'self',effect:'sealing-dampening',requires:'barrier-seal',description:'Choose one standard element and allied band. Allies currently in that band take35% less matching-element HP damage for2 caster own turns. Moving out loses protection; matching fields do not stack.'},
 {...base,id:'seal-break',sourceId:'FUU-017',label:'Seal Break',branch:'Counter-Sealing',rank:'B',tp:3,cost:12,handSigns:4,cooldown:2,targetType:'any',effect:'seal-break',revealing:true,description:'Select one visible/known eligible seal, barrier layer or ward. Rank-adjusted Seal Break contest; only the committed effect can be removed. No HP damage.'}
);
SEALING_CATALOGUE.push(
 {...base,id:'barrier-array',sourceId:'FUU-019',label:'Barrier Array',branch:'Barrier',rank:'A',tp:5,cost:24,handSigns:6,cooldown:0,oncePerEncounter:true,targetType:'self',effect:'sealing-array',requires:'barrier-seal',description:'Once per encounter: every active squad member receives30 non-additive Barrier, until broken or2 recipient own turns. Separate from single-target Barrier Seal.'},
 {...base,id:'lockdown-array',sourceId:'FUU-020',label:'Lockdown Array',branch:'Control',rank:'A',tp:5,cost:26,handSigns:7,cooldown:0,oncePerEncounter:true,targetType:'self',effect:'sealing-lockdown',area:true,accuracyBase:70,requires:'binding-seal',description:'Choose an enemy band. Once per encounter, contest each occupant once: success applies movement-only Bind; resistance applies Slow I (−10% gauge gain).1 target turn; no HP damage.'},
 {...base,id:'chakra-lock-seal',sourceId:'FUU-021',label:'Chakra Lock Seal',branch:'Anti-Jutsu',rank:'A',tp:5,cost:20,handSigns:4,cooldown:4,targetType:'enemy',effect:'sealing-lock',revealing:true,accuracyBase:70,requires:'chakra-suppression-seal',description:'Exposed or controlled enemy only:70 base Seal Control vs Chakra Stability. Prevent Chakra-costing techniques for1 target turn. Free actions/items remain usable; Seal Break can remove the lock.'}
);
SEALING_CATALOGUE.push({...base,id:'grand-storage-seal',sourceId:'FUU-018',label:'Grand Storage Seal',branch:'Storage',rank:'A',tp:5,cost:10,handSigns:0,cooldown:0,targetType:'self',effect:'sealing-storage',combatUsable:false,storageFraction:.6,quickRetrieval:true,requires:'expanded-storage-seal',description:'Mission Supplies:60% extra sealed capacity, highest tier only. Pay10 Chakra at departure when used. One quick retrieval per own turn; item use/attack still costs its normal action.'});
export const sealingAnchorReady=actor=>Number(actor?.conditions?.['sealing-anchor']?.remaining||0)>0;
// Call only after a successful hostile contest with an otherwise legal displacement.
export function consumeSealingAnchor(actor,logs=[]){
 if(!sealingAnchorReady(actor))return false;
 const name=actor.conditions['sealing-anchor'].source==='earth'?'Anchored Ground':'Anchoring Seal';
 actor.conditions={...actor.conditions};delete actor.conditions['sealing-anchor'];
 logs.push(`${actor.name||actor.id}'s ${name} prevents the forced move and is consumed.`);return true;
}
export const sealingConditionKeys=key=>key==='damage-down'?['sealing-damage-down','sealing-weakening']:key==='chakra-strain'?['sealing-chakra-drag','sealing-chakra-friction','sealing-suppression']:[`sealing-${key}`];
export const sealingPower=(actor,key)=>Math.max(0,...sealingConditionKeys(key).map(id=>{const c=actor?.conditions?.[id];return c?.remaining>0?Number(c.power||0):0;}));
// Working integer economy: retain legacy affinity rounding, then round strain upward once.
export function sealingActionCost(actor,action){
 const base=Number(action?.cost||0);if(base<=0)return base;
 const affinity=actor?.affinityKnown&&actor?.affinity&&action?.element===actor.affinity;
 const cost=affinity?Math.max(1,Math.round(base*.9)):base;
 const strain=sealingPower(actor,'chakra-strain');return strain?Math.ceil(cost*(1+strain)-1e-9):cost;
}
export const SEALING_ACTIONS=Object.fromEntries(SEALING_CATALOGUE.map(a=>[a.label,a]));
export function storageProfile(actor,normalCapacity){
 const known=actor?.jonin?.knownTechniques||actor?.knownTechniques||actor?.sourceStudent?.visible?.techniques||actor?.techniques||[];
 const technique=SEALING_CATALOGUE.filter(a=>a.storageFraction&&known.includes(a.label)).sort((a,b)=>b.storageFraction-a.storageFraction)[0];
 return {sealedCapacity:technique?Math.floor(normalCapacity*technique.storageFraction):0,sealingCost:technique?.cost||0,sealingLabel:technique?.label||null,storageFraction:technique?.storageFraction||0,quickRetrieval:!!technique?.quickRetrieval};
}

export const sealE=v=>{const a=Math.max(0,Math.min(100,Number(v)||0));return Math.min(a,60)+.5*Math.min(Math.max(a-60,0),20)+.25*Math.min(Math.max(a-80,0),20);};
export const sealingScore=a=>Number(a?.sealingProficiency??a?.jonin?.sealingProficiency??a?.disciplines?.['Sealing Arts']??(a?.jonin?.specialty==='Sealing Arts'?70:0));
export const sealControl=a=>.5*sealE(a?.stats?.Control)+.35*sealE(sealingScore(a))+.15*sealE(a?.stats?.Resolve);
export const sealBreakScore=a=>.45*sealE(a?.stats?.Control)+.35*sealE(sealingScore(a))+.2*sealE(a?.stats?.Perception);
export const suppressionChance=(a,t)=>t?.controlImmune?0:Math.max(10,Math.min(95,68+.25*(sealControl(a)-(.6*sealE(t?.stats?.Control)+.4*sealE(t?.stats?.Resolve)))));
export const sealMetadata=(a,action)=>({sourceAction:action.id,sourceRank:action.rank||'C',sealControl:sealControl(a),sourceOwnerSide:a.side,casterId:a.id,dispellable:true,visible:true});
export const suppressedOutput=a=>a?.conditions?.['sealing-suppression']?.remaining>0?.9:1;
export const chakraDerived=action=>action?.chakraDerived===true||!action?.puppetCommand&&(['ninjutsu','genjutsu'].includes(action?.formula)||action?.medicalDamage||action?.medicalScaling||['Medical','Sealing Arts','Ninjutsu','Genjutsu'].includes(action?.category)&&!['taijutsu','weapon'].includes(action?.formula));
export const chakraOutput=(a,action,value)=>value*(chakraDerived(action)?suppressedOutput(a):1);
export const SEAL_ELEMENTS=['Fire','Water','Earth','Wind','Lightning'];
export const dampeningChoice=a=>({band:['Front','Mid','Back'].includes(a?.dampeningBandChoice)?a.dampeningBandChoice:a?.formationBand||'Front',element:SEAL_ELEMENTS.includes(a?.dampeningElementChoice)?a.dampeningElementChoice:'Fire'});
export function dampeningFactor(state,target,action){
 if(!SEAL_ELEMENTS.includes(action?.element))return 1;
 return state?.combatants?.some(a=>{const c=a.conditions?.['sealing-dampening'];return a.hp>0&&c?.remaining>0&&c.side===target?.side&&c.band===(target?.formationBand||'Front')&&c.element===action.element;})?.65:1;
}
