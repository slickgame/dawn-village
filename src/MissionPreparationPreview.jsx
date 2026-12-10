import React, { useCallback, useEffect, useRef, useState } from 'react';
import BingoBook from './BingoBook.jsx';
import {GoldCacheStudyContext} from './GoldCacheStudyContext.js';
import {ChestPresentationContext} from './ChestPresentationContext.js';
import {goldStudyCase, goldStudyOdds, goldStudySummary, goldStudyTreasure} from './goldCacheStudy.js';
import {silverStudyMode, silverStudyPlan, silverStudySeed, silverStudyOdds, silverStudyDiscoveries} from './silverChestStudy.js';
import {chestPreviewStyle} from './chestPreviewStyle.js';
import EquipmentManager from './EquipmentManager.jsx';
import { FieldFirstAidPreviewCare } from './FieldFirstAid.jsx';
import MissionAwareCombatSandbox from './MissionAwareCombatSandbox.jsx';
import MissionBoard from './MissionBoard.jsx';
import {SupplyTransferPreviewContext} from './SupplyTransferPreviewContext.js';
import MissionPreparation from './MissionPreparation.jsx';
import { recordBingoBookAnalysis } from './bingoBook.js';
import { applyCatCombatResult } from './catEscalation.js';
import { acceptCat, deployCat } from './catMission.js';
import { activeMissionCombatSpec } from './combat.js';
import { chestRevealDirection as parseChestRevealDirection } from './chestOpening.js';
import { canApplyCombatReport, matchesActiveMissionCombat } from './combatCheckpoint.js';
import { applyCombatGrowth } from './combatGrowth.js';
import { applyCombatRelationshipEvents } from './combatRelationshipPersistence.js';
import { applyDevelopmentTelemetry } from './developmentTelemetry.js';
import { ensureEquipmentState, equipItem } from './equipment.js';
import { carriedCount, carriedFindPack, carrierLimit, decideFieldFind, offerFieldFind } from './carriedSupplies.js';
import { findPackItems } from './cacheEquipment.js';
import { FIELD_ITEM_LIBRARY } from './fieldInventory.js';
import { cacheLootContext, CHEST_PILOT_ROUTE_VERSION, SILVER_REBALANCE_ROUTE_VERSION } from './cachePilotLoot.js';
import {fieldSalvagePreviewSeeds,fieldSalvageVictoryPreview} from './fieldSalvagePreview.js';
import { createTreasure, KEY_TIERS } from './fieldTreasure.js';
import { createFieldMoment } from './fieldRelationships.js';
import { ensurePrototypeVisuals } from './geninAssets.js';
import { acceptHerb, applyHerbCombatResult, deployHerb } from './herbMission.js';
import { finalizeCreator, freshCreator } from './joninCreation.js';
import { beginMissionDeployment, setMissionDeploymentLeader, setMissionDeploymentSlot } from './missionDeployment.js';
import { ensureMissionState } from './missionGeneration.js';
import { allPackedTotals, beginPacking, changePacking, packedTotals, packSize, validatePacking } from './missionPacking.js';
import { updateMissionResourcesFromCombatReport } from './missionPersistence.js';
import { dismissRouteOutcome, enterRouteNode, resolveRouteNode, routeStatus, withdrawRoute } from './missionRoute.js';
import { recordCombatRelationshipSeeds } from './relationshipSeeds.js';
import { applyFieldRelationshipEvent } from './relationships.js';
import { routeFieldState } from './routeFieldState.js';
import { ensureIntegratedRun } from './trainingIntegration.js';
import { grantStudentTechniqueProgress } from './techniqueLearning.js';

const sampleSeed = 'lantern-campaign-0';
const leaderId = 'player-jonin';
// The approved Day 3 specimen is a fixed roster. Keep its character
// source records here rather than rerolling or overriding rendered stats.
const sampleRoster = [
  {
    id: "genin-0-535659672",
    name: "Sumi Aven",
    age: 20,
    gender: "Boy",
    rank: "Genin",
    academyRecord: "Technique exercises are among their better Academy marks. Chakra reserves appear stronger than most classmates at this stage.",
    firstImpression: "Studies the room before settling into place.",
    background: "Hospital Household",
    backgroundNote: "Familiar with recovery wards and basic first-aid routines, but has no formal medical training.",
    visualProfile: {"version": 1,"artSeed": "genin-art-0-827518","ageStage": "young-genin","portraitAsset": null,"fullBodyAsset": null,"battleAssetSet": null,"designStatus": "curated-art-set","build": "solidly built","skinTone": "warm tan","hairShape": "cropped curls","hairColor": "silver-gray","eyeColor": "brown","palette": "navy and pale gray","outfitSilhouette": "short hooded layer","headbandPlacement": "forehead","accessory": "small charm","marker": 89,"source": "curated-roster","libraryAssetId": "nobu","artSetId": "nobu","assetFolder": "Nobu"},
    appearance: {"build": "solidly built","palette": "navy and pale gray","headband": "forehead","marker": 89},
    visible: {"attributes": {"Vitality": "Average","Strength": "Average","Agility": "Average","Chakra": "Good","Control": "Good","Perception": "Unknown","Resolve": "Average"},"disciplines": {"Ninjutsu": "Excellent","Taijutsu": "Average","Genjutsu": "Above Average"},"affinity": "Earth","techniques": ["Clone Technique","Transformation","Substitution","Chakra Diagnostic","Wound Closure"]},
    hidden: {"attributes": {"Vitality": 51,"Strength": 48,"Agility": 55,"Chakra": 61,"Control": 61,"Perception": 47,"Resolve": 54},"growth": {"Vitality": 71,"Strength": 82,"Agility": 60,"Chakra": 72,"Control": 99,"Perception": 76,"Resolve": 37},"disciplineAptitudes": {"Ninjutsu": 82,"Taijutsu": 46,"Genjutsu": 62},"specialtyAptitudes": {"Ninja Tools": 43,"Summoning": 55,"Medical Arts": 67,"Sensory Arts": 54,"Sealing Arts": 61,"Generalist": 65},"affinity": "Earth","coreTrait": "Cautious","secondaryTrait": "Cheerful","rareTrait": "Late Bloomer","rareTraitDescription": "Several important growth aptitudes rise more strongly after sustained field experience.","goal": "become a Jonin","fear": null,"toolFamiliarity": {"Kunai": 18,"Shuriken": 10,"Senbon": 4,"Wire": 6,"Explosive Tags": 4,"Blade": 6,"Staff": 29},"attributePotential": {"Vitality": 2,"Strength": 3,"Agility": 1,"Chakra": 2,"Control": 5,"Perception": 3,"Resolve": -1}},
  },
  {
    id: "genin-1-199847748",
    name: "Yuzu Kaji",
    age: 19,
    gender: "Girl",
    rank: "Genin",
    academyRecord: "Live sparring and movement drills are among their stronger evaluations. Speaks little during class but follows demonstrations closely.",
    firstImpression: "Offers only a short greeting and watches carefully.",
    background: "Civilian Household",
    backgroundNote: "No established shinobi tradition; Academy instructors describe strong independence.",
    visualProfile: {"version": 1,"artSeed": "genin-art-1-797979","ageStage": "young-genin","portraitAsset": null,"fullBodyAsset": null,"battleAssetSet": null,"designStatus": "curated-art-set","build": "compact and athletic","skinTone": "golden brown","hairShape": "braided","hairColor": "ash blond","eyeColor": "hazel","palette": "indigo and cream","outfitSilhouette": "long split tunic","headbandPlacement": "forehead","accessory": "none","marker": 31,"source": "curated-roster","libraryAssetId": "kiko","artSetId": "kiko","assetFolder": "Kiko"},
    appearance: {"build": "compact and athletic","palette": "indigo and cream","headband": "forehead","marker": 31},
    visible: {"attributes": {"Vitality": "Average","Strength": "Average","Agility": "Below Average","Chakra": "Below Average","Control": "Below Average","Perception": "Average","Resolve": "Unknown"},"disciplines": {"Ninjutsu": "Needs Work","Taijutsu": "Excellent","Genjutsu": "Needs Work"},"affinity": "Water","techniques": ["Clone Technique","Transformation","Substitution","Sweeping Kick","Driving Strike"]},
    hidden: {"attributes": {"Vitality": 54,"Strength": 50,"Agility": 42,"Chakra": 43,"Control": 47,"Perception": 50,"Resolve": 49},"growth": {"Vitality": 57,"Strength": 73,"Agility": 87,"Chakra": 43,"Control": 49,"Perception": 60,"Resolve": 71},"disciplineAptitudes": {"Ninjutsu": 36,"Taijutsu": 72,"Genjutsu": 41},"specialtyAptitudes": {"Ninja Tools": 37,"Summoning": 70,"Medical Arts": 74,"Sensory Arts": 29,"Sealing Arts": 47,"Generalist": 37},"affinity": "Water","coreTrait": "Reserved","secondaryTrait": "Observant","rareTrait": "Late Bloomer","rareTraitDescription": "Several important growth aptitudes rise more strongly after sustained field experience.","goal": "become stronger than an older sibling","fear": null,"toolFamiliarity": {"Kunai": 7,"Shuriken": 26,"Senbon": 9,"Wire": 13,"Explosive Tags": 30,"Blade": 4,"Staff": 14},"attributePotential": {"Vitality": 1,"Strength": 2,"Agility": 4,"Chakra": -1,"Control": 0,"Perception": 1,"Resolve": 2}},
  },
  {
    id: "genin-2-130085090",
    name: "Akira Ibara",
    age: 20,
    gender: "Boy",
    rank: "Genin",
    academyRecord: "Technique exercises are among their better Academy marks. Rarely commits to a drill without taking an extra moment to read it.",
    firstImpression: "Studies the room before settling into place.",
    background: "Refugee Household",
    backgroundNote: "Family settled in Dawn after leaving a neighboring region several years ago.",
    visualProfile: {"version": 1,"artSeed": "genin-art-2-126427","ageStage": "young-genin","portraitAsset": null,"fullBodyAsset": null,"battleAssetSet": null,"designStatus": "curated-art-set","build": "tall and narrow","skinTone": "deep brown","hairShape": "cropped curls","hairColor": "deep navy","eyeColor": "gray","palette": "brown and muted gold","outfitSilhouette": "long split tunic","headbandPlacement": "upper arm","accessory": "neck scarf","marker": 168,"source": "curated-roster","libraryAssetId": "ren","artSetId": "ren","assetFolder": "Ren"},
    appearance: {"build": "tall and narrow","palette": "brown and muted gold","headband": "upper arm","marker": 168},
    visible: {"attributes": {"Vitality": "Below Average","Strength": "Average","Agility": "Average","Chakra": "Below Average","Control": "Average","Perception": "Average","Resolve": "Unknown"},"disciplines": {"Ninjutsu": "Excellent","Taijutsu": "Needs Work","Genjutsu": "Needs Work"},"affinity": "Wind","techniques": ["Clone Technique","Transformation","Substitution","Projected Strike","Chakra Burst"]},
    hidden: {"attributes": {"Vitality": 43,"Strength": 56,"Agility": 49,"Chakra": 47,"Control": 50,"Perception": 53,"Resolve": 51},"growth": {"Vitality": 52,"Strength": 77,"Agility": 52,"Chakra": 35,"Control": 46,"Perception": 48,"Resolve": 79},"disciplineAptitudes": {"Ninjutsu": 78,"Taijutsu": 35,"Genjutsu": 37},"specialtyAptitudes": {"Ninja Tools": 33,"Summoning": 74,"Medical Arts": 50,"Sensory Arts": 84,"Sealing Arts": 36,"Generalist": 54},"affinity": "Wind","coreTrait": "Cautious","secondaryTrait": "Restless","rareTrait": "Fragile Constitution","rareTraitDescription": "Serious physical injuries are somewhat more likely when badly wounded.","goal": "simply become dependable","fear": "failing teammates","toolFamiliarity": {"Kunai": 4,"Shuriken": 3,"Senbon": 9,"Wire": 2,"Explosive Tags": 11,"Blade": 21,"Staff": 27},"attributePotential": {"Vitality": 0,"Strength": 3,"Agility": 0,"Chakra": -1,"Control": 0,"Perception": 0,"Resolve": 3}},
  },
];
const fullScreenDialogStyle = { inset: 0, margin: 0, border: 0, padding: 0, width: '100%', height: '100%',
  maxWidth: 'none', maxHeight: 'none', background: 'transparent' };

function checked(result) {
  if (!result?.ok) throw new Error(`Mission preparation preview: ${result?.reason || 'sample setup failed'}`);
  return result.run;
}

/** Reconstruct the reviewed Day 3 field cell without loading any campaign data. */
function sampleRun(state, contract = 'herb', specialty = state === 'sealed' ? 'Sealing Arts' : 'Generalist', seed = sampleSeed) {
  const sealed = state === 'sealed';
  const creator = freshCreator();
  const jonin = finalizeCreator({ ...creator, name: 'Rin', affinity: 'Fire',
    primary: 'Ninjutsu', secondary: 'Genjutsu', specialty,
    attributes: { ...creator.attributes, Vitality: 70, Perception: 85 },
    selectedTechniqueIds: ['distant-voice', 'ember-shot', ...(sealed ? ['storage-seal'] : [])] });
  const squad = structuredClone(sampleRoster);
  if (state === 'caution') squad[1].injuries = [{ id: 'battle-wound:preview:yuzu',
    kind: 'battle-wound', severity: 'moderate', reason: 'low-hp', recordedDay: 2 }];
  let run = ensureMissionState(ensurePrototypeVisuals(ensureEquipmentState(ensureIntegratedRun({
    seed, squadNumber: 1, day: 3, ryo: 150, jonin, squad
  }))));
  const [sumi, yuzu, akira] = run.squad;
  for (const [id, slot, item] of [[leaderId, 'weapon', 'field-sword'], [sumi.id, 'tool', 'shuriken-pouch'],
    [yuzu.id, 'tool', 'senbon-kit'], [akira.id, 'weapon', 'field-staff']]) {
    run = checked(equipItem(run, id, slot, item));
  }
  run = beginMissionDeployment(checked(contract === 'cat' ? acceptCat(run) : acceptHerb(run)));
  [leaderId, sumi.id, yuzu.id, akira.id].forEach((id, index) => {
    run = checked(setMissionDeploymentSlot(run, index, id));
  });
  run = beginPacking(checked(setMissionDeploymentLeader(run, leaderId)));
  for (const [id, item] of [[leaderId, 'first-aid-kit'], [leaderId, 'chakra-ration'],
    [sumi.id, 'smoke-bomb'], [yuzu.id, 'stabilizing-salve']]) {
    run = checked(changePacking(run, id, item, 1));
  }
  if (sealed) run = checked(changePacking(run, leaderId, 'first-aid-kit', 1, { sealed: true }));
  if (state === 'blocked') {
    // Simulate a stock change after this draft was packed. Removing the
    // unavailable First Aid Kit in Supplies clears the real readiness error.
    run = { ...run, fieldInventory: { ...run.fieldInventory,
      items: { ...run.fieldInventory?.items, 'first-aid-kit': 0 } } };
  }
  return run;
}

function PreviewDialog({ children, label, onClose, large = false }) {
  const ref = useRef(null);
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog.open) dialog.showModal();
  }, []);
  return <dialog ref={ref} aria-label={label} className={large ? undefined : 'roster-picker'}
    style={large ? fullScreenDialogStyle : undefined}
    onClose={event => { if (event.target === event.currentTarget) onClose(); }}>
    {children(() => ref.current.close())}
  </dialog>;
}

function PreparationPlaytest({ params }) {
  const initialStage = params.get('step') === 'review' ? 2 : 1;
  const state = initialStage === 2 ? params.get('state') : null;
  const [run, setRun] = useState(() => sampleRun(state));
  const [revision, setRevision] = useState(0);
  const [person, setPerson] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const onExit = () => window.location.assign(import.meta.env.BASE_URL);
  const reset = () => {
    setRun(sampleRun(state));
    setRevision(current => current + 1);
    setFeedback(null);
  };
  const validateDeparture = () => {
    const result = validatePacking(run);
    const packed = packSize(allPackedTotals(run.missions.activeMission.packing));
    setFeedback(result.ok ? { title: 'Ready to deploy', copy: `${packed} packed ${packed === 1 ? 'supply fits' : 'supplies fit'} the assigned field cell. This preview stops at departure. No mission started and no campaign save changed.` }
      : { title: 'Review your preparations', copy: result.reason });
  };

  return <>
    <MissionPreparation key={revision} run={run} canPack initialStage={initialStage} onChange={setRun}
      boardLabel="‹ Return to game" onBoard={onExit} onDeploy={validateDeparture}
      onRelease={() => setFeedback({ title: 'Reset this sample?', copy: 'This restores the sample squad and its original packs without changing your campaign.', reset: true })}
      onReviewEquipment={id => setPerson(id || run.missions.activeMission.deployment?.leaderId || leaderId)} />
    {person && <PreviewDialog large label="Review Equipment" onClose={() => setPerson(null)}>
      {close => <EquipmentManager run={run} initialCharacterId={person} readOnly onClose={close} />}
    </PreviewDialog>}
    {feedback && <PreviewDialog label="Mission preparation preview" onClose={() => setFeedback(null)}>
      {close => <>
        <header className="picker-header"><div className="picker-heading">
          <p className="picker-slot">Mission Preparation · Preview</p><h2>{feedback.title}</h2>
          <p className="picker-description">{feedback.copy}</p>
        </div></header>
        <footer className="picker-footer">
          {feedback.reset && <button type="button" className="picker-remove" onClick={reset}>Reset sample</button>}
          <button type="button" className="picker-cancel" onClick={close}>Back to preparation</button>
        </footer>
      </>}
    </PreviewDialog>}
  </>;
}

// Each seed yields a same-tier key and chest, including the concept's actual
// Bronze First Aid Kit drop. Both nodes use the campaign's treasure generator.
// Open ?preview=mission-preparation&step=route&activity=chest (or key).
// Optional tier=Bronze|Silver|Gold, state=missing|full|ko, contract=herb|cat.
const waysideSeeds = {Bronze:'wayside-8', Silver:'wayside-45', Gold:'wayside-6048'};
const waysideStops = {key:'3:1', chest:'4:1'};
// These seeds use the actual tiered generator and always include a matching
// key. They only apply to the disposable playtest, never to a campaign.
function waysidePreviewSeed(tier, sample, contract, threeSlots) {
  if (sample === 'signature') {
    if (tier === 'Bronze') return 'wayside-pilot-700';
    if (tier === 'Silver') return contract === 'cat' ? 'wayside-pilot-393' : 'wayside-pilot-5492';
  }
  if (sample === 'basic') {
    if (tier === 'Bronze') return 'wayside-pilot-15';
    if (tier === 'Silver') return 'wayside-pilot-1350';
  }
  if (sample === 'passive' && tier === 'Bronze') return 'wayside-pilot-41';
  // Same matching key and three-slot base bundle on both campaign versions.
  // The new route naturally rolls its signature. No contents override is used.
  if (tier === 'Gold' && threeSlots && !goldStudyCase(sample)) return 'wayside-campaign-21671';
  return waysideSeeds[tier];
}
const featuredEncounters = { relationship: 'banter', banter: 'banter', ambition: 'ambition', reconciliation: 'reconciliation', credit: 'credit', contest: 'contest', handoff: 'handoff' };
// These expeditions yield two successful checks at stage six and a reachable squad moment afterward.
const creditSamples = {
  herb: {seed: 'lantern-credit-1', checks: ['leaves', 'soil']},
  cat: {seed: 'lantern-credit-12', checks: ['witness', 'prints']},
};
// Each route opens at a clearing linked directly to a squad moment.
const contestSeeds = { herb: 'lantern-contest-22', cat: 'lantern-contest-57' };
// Both contracts naturally put a squad moment in the opening stage.
const packHandoffSeed = 'lantern-pack-90';
// These route seeds connect a first-stage clearing to a second-stage squad
// moment. The live route resolver records the incident and chooses its cast.
const callbackSamples = {
  cat: {
    peer: ['lantern-callback-248', '1:2', '2:1'],
    'mentor-first': ['lantern-callback-55', '1:1', '2:1'],
    'student-first': ['lantern-callback-1606', '1:1', '2:0']
  },
  herb: {
    peer: ['lantern-callback-315', '1:2', '2:2'],
    'mentor-first': ['lantern-callback-489', '1:1', '2:2'],
    'student-first': ['lantern-callback-53', '1:1', '2:1']
  }
};

function prepareHandoffSquad(prepared, variant) {
  const [sumi, yuzu] = prepared.squad;
  const helperId = variant === 'mentor-first' ? leaderId : variant === 'student-first' ? sumi.id : yuzu.id;
  const carrierId = variant === 'student-first' ? leaderId : sumi.id;
  let next = prepared;
  const keep = new Set([helperId, carrierId]);
  prepared.missions.activeMission.deployment.slots.forEach((id, index) => {
    if (id && !keep.has(id)) next = checked(setMissionDeploymentSlot(next, index, null));
  });
  const captain = keep.has(leaderId) ? leaderId : carrierId;
  next = checked(setMissionDeploymentLeader(next, captain));
  const ration = 'chakra-ration';
  const packs = next.missions.activeMission.packing.packs;
  if (packs[helperId]?.[ration]) next = checked(changePacking(next, helperId, ration, -1));
  for (let count = packs[carrierId]?.[ration] || 0; count < 2; count += 1) {
    next = checked(changePacking(next, carrierId, ration, 1));
  }
  // The briefing is disposable. The worn carrier enters the field with patrol fatigue.
  if (carrierId === leaderId) return { ...next, jonin: { ...next.jonin, fatigue: 12 } };
  return { ...next, squad: next.squad.map(student => student.id === carrierId
    ? { ...student, development: { ...student.development, fatigue: 12 } } : student) };
}

function prepareWaysidePacks(prepared, tier, variant) {
  const [sumi, yuzu, akira] = prepared.squad;
  const packs = {
    [leaderId]: {'field-medicine':1, 'chakra-ration':2},
    [sumi.id]: {'chakra-ration':2, 'smoke-bomb':2, 'first-aid-kit':2},
    [yuzu.id]: {'smoke-bomb':1, 'chakra-ration':1},
    [akira.id]: {'first-aid-kit':1, 'chakra-ration':1},
  };
  if (variant === 'full' || variant === 'near-full') {
    const free = variant === 'near-full' ? 1 : 0;
    for (const [id, items] of Object.entries(packs)) items['chakra-ration'] += carrierLimit(id) - free - packSize(items);
  }
  prepared.fieldInventory = { ...prepared.fieldInventory, items:packedTotals(packs),
    keys:{Bronze:1, Silver:1, Gold:0, [tier]:variant === 'missing' ? 0 : 1} };
  prepared.missions.activeMission.packing.packs = packs;
}

function prepareTransferPacks(prepared, full) {
  const [sumi,yuzu,akira] = prepared.squad;
  const packs={
    [sumi.id]:{'chakra-ration':2,'smoke-bomb':2,'first-aid-kit':2},
    [yuzu.id]:{'field-medicine':1,'stabilizing-salve':1,'chakra-ration':1},
    [leaderId]:{'field-medicine':2,'concentrated-ration':1,'first-aid-kit':1},
    [akira.id]:{'smoke-bomb':1,'first-aid-kit':1}
  };
  if (full) packs[yuzu.id]['concentrated-ration']=3;
  prepared.fieldInventory={...prepared.fieldInventory,items:packedTotals(packs)};
  prepared.missions.activeMission.packing.packs=packs;
}

function deployedSample(contract, activity, variant, tier = 'Bronze', lootSample, showRestGear = false, threeSlots = false, silverMode = null, goldSampleOptions, salvageBundle = false, salvageStudy = null) {
  const featuredKind = featuredEncounters[activity];
  const callback = featuredKind === 'banter' && (callbackSamples[contract][variant] || callbackSamples[contract].peer);
  const seed = callback ? callback[0] : {reconciliation: 'lantern-campaign-7', credit: creditSamples[contract].seed,
    contest: contestSeeds[contract], handoff: packHandoffSeed, salvage:fieldSalvagePreviewSeeds[contract]}[activity] || sampleSeed;
  let prepared = sampleRun(null, contract, activity === 'aid' ? 'Medical Arts' : undefined, seed);
  const wayside = Object.hasOwn(waysideStops, activity);
  if (wayside) prepareWaysidePacks(prepared, tier, variant);
  if (activity === 'salvage' && ['full','near-full'].includes(variant)) prepareWaysidePacks(prepared,'Bronze',variant);
  if (activity === 'transfer') prepareTransferPacks(prepared, variant === 'full');
  const goldSample = activity === 'chest' && tier === 'Gold' ? goldStudyCase(lootSample) : null;
  if (goldSample) prepared = {...prepared, armoryStock:{...prepared.armoryStock, 'trail-canteen':1}};
  if (featuredKind === 'handoff') prepared = prepareHandoffSquad(prepared, variant);
  if (featuredKind === 'reconciliation') {
    const [sumi, yuzu, akira] = prepared.squad;
    const mentor = {id: leaderId, name: prepared.jonin.name};
    let from = sumi, toward = yuzu;
    if (variant === 'mentor-first') [from, toward] = [mentor, akira];
    if (variant === 'student-first') [from, toward] = [akira, mentor];
    const incident = 'At the watch change, ' + from.name + ' marked the east fork clear before ' + toward.name + ' had finished checking it.';
    prepared = applyFieldRelationshipEvent(prepared, [{
      id: 'sample-watch-handoff:disagreement', type: 'field-disagreement', positive: false, trigger: 'disagreement',
      fromId: from.id, fromName: from.name, towardId: toward.id, towardName: toward.name,
      incident, note: 'They left the handoff with the route mark still in dispute.',
      missionId: 'sample-watch-handoff', mission: contract === 'cat' ? 'Medicinal Herb Gathering' : 'Missing Cat Recovery',
      day: prepared.day - 1
    }]);
  }
  // Prior study belongs only to this disposable playtest. The ordinary
  // campaign and all exercise costs and grants still use the game rules.
  if (activity === 'elemental') prepared.squad = prepared.squad.map(student => student.hidden?.affinity === 'Wind'
    ? grantStudentTechniqueProgress(student, 'Wind Cutter', 100, {type:'Self Discovery', day:2, detail:'Disposable preview prior study'}).student : student);
  if (activity === 'sparring' && variant === 'coached') prepared.jonin = {...prepared.jonin,
    proficiencies:{...prepared.jonin.proficiencies,Taijutsu:75}};
  if (activity === 'aid') {
    const [sumi, yuzu, akira] = prepared.squad;
    const lesson = { type: 'Peer Instruction', sourceName: prepared.jonin.name, day: 2 };
    const healer = grantStudentTechniqueProgress(sumi, 'Healing Palm', 100, lesson).student;
    healer.development.techniqueUsage = { ...healer.development.techniqueUsage, 'Healing Palm': 3 };
    prepared.squad = [healer, grantStudentTechniqueProgress(yuzu, 'Healing Palm', 50, lesson).student, akira];
  }
  if (activity === 'recovery' && showRestGear) {
    prepared = {...prepared, armoryStock:{...prepared.armoryStock, 'weatherproof-cloak':1, 'trail-canteen':1}};
    prepared = checked(equipItem(prepared, leaderId, 'body', 'weatherproof-cloak'));
    prepared = checked(equipItem(prepared, leaderId, 'accessory', 'trail-canteen'));
  }
  const run = checked(contract === 'cat' ? deployCat(prepared, { branching: true }) : deployHerb(prepared, { branching: true }));
  if (activity === 'salvage') return fieldSalvageVictoryPreview(run,contract,{bundle:salvageBundle,study:salvageStudy});
  if (callback) {
    const [, clearingId, exchangeId] = callback;
    const clearing = checked(enterRouteNode(run, clearingId));
    if (variant === 'source') return clearing;
    const rested = checked(resolveRouteNode(clearing, {mode:'rest'}, clearingId));
    return checked(enterRouteNode(checked(dismissRouteOutcome(rested)), exchangeId));
  }
  if (featuredKind === 'handoff') {
    const route = routeFieldState(run).routeMap;
    const stop = route.nodes.find(node => node.event === 'relationship' && routeStatus(route, node) === 'Reachable');
    return stop ? checked(enterRouteNode(run, stop.id)) : run;
  }
  if (activity === 'aid' || wayside) {
    const actors = routeFieldState(run).actors;
    const patient = actors.find(actor => actor.id === prepared.squad[2].id);
    patient.hp = Math.max(1, patient.maxHp - 29);
    if (variant === 'ko') actors.find(actor => actor.id === leaderId).hp = 0;
  }
  if (wayside || featuredKind || ['elemental', 'hands', 'sparring', 'aid'].includes(activity)) {
    const route = routeFieldState(run)?.routeMap;
    const event = { hands: 'hands', sparring: 'spar', elemental: 'element', aid: 'aid' }[activity];
    if (wayside) {
      const field = routeFieldState(run);
      field.treasures ||= {};
      if (tier === 'Gold' && goldSampleOptions?.legacy && !goldSample) route.version = SILVER_REBALANCE_ROUTE_VERSION;
      const context = cacheLootContext(run.missions.activeMission, route);
      const treasureSeed = silverMode ? silverStudySeed(lootSample) : waysidePreviewSeed(tier, lootSample, contract, threeSlots);
      // Keep previously shared named fixtures reproducible without changing the current campaign plan.
      const legacyFixture = !silverMode && tier==='Silver' && ['basic','signature'].includes(lootSample);
      const silverPlan = silverStudyPlan(route.version, context, legacyFixture?'current':silverMode);
      if (legacyFixture) route.version = CHEST_PILOT_ROUTE_VERSION;
      if (silverMode) run.chestLootDiscoveries = silverStudyDiscoveries(silverStudyOdds(route.version, context, silverMode));
      for (const [kind, id] of Object.entries(waysideStops)) {
        const node = route.nodes.find(entry => entry.id === id);
        node.event = kind;
        const treasure = createTreasure(treasureSeed, node, route.version, context, silverPlan);
        field.treasures[id] = goldSample && kind === 'chest'
          ? goldStudyTreasure(treasure, contract, goldSample, threeSlots, goldSampleOptions) : treasure;
      }
    }
    // Enter through the campaign node so the sample uses the ordinary eligibility and resolution rules.
    let featuredMoment;
    const drillSite = featuredKind === 'contest' && route.nodes.find(node => node.stage === 1 && node.event === 'rest');
    if (featuredKind === 'contest') {
      featuredMoment = variant === 'drill' ? drillSite
        : route.nodes.find(node => drillSite?.next?.includes(node.id) && node.event === 'relationship');
    } else if (featuredKind === 'credit') {
      featuredMoment = route.nodes.find(node => node.stage > 6 && node.event === 'relationship');
    } else if (featuredKind === 'reconciliation') {
      featuredMoment = route.nodes.find(node => node.event === 'relationship');
    } else if (featuredKind) {
      const earlyNodes = route.nodes.filter(node => node.stage < 6);
      const [sumi, yuzu] = prepared.squad;
      const listener = featuredKind === 'ambition' ? leaderId : yuzu.id;
      const matchesCast = node => {
        const moment = createFieldMoment(run, node.id);
        return moment?.kind === featuredKind && moment.fromId === sumi.id && moment.towardId === listener;
      };
      const naturalStop = earlyNodes.find(node => node.event === 'relationship');
      featuredMoment = earlyNodes.find(matchesCast) || naturalStop || earlyNodes[0];
      featuredMoment.event = 'relationship';
    }
    const target = featuredMoment || (wayside ? route.nodes.find(node => node.id === waysideStops[activity])
      : route?.nodes.find(node => node.event === event && (activity !== 'elemental' || node.stage === 4)));
    const pathTo = node => node.id === target?.id ? [node] : node.stage >= (target?.stage || 0) ? null
      : node.next.map(id => route.nodes.find(entry => entry.id === id)).filter(Boolean).map(pathTo).find(Boolean)?.reduce((path, entry) => [...path, entry], [node]);
    const starts = drillSite ? [drillSite] : route.nodes.filter(node => routeStatus(route, node) === 'Reachable');
    const path = target && starts.map(pathTo).find(Boolean);
    if (!path) return run;
    let next = run;
    for (const node of path) {
      const entered = enterRouteNode(next, node.id);
      if (!entered.ok) return run;
      if (node.id === target.id) return entered.run;
      let atStop = entered.run;
      if (featuredKind === 'credit' && node.stage === 6) {
        const [first, second] = prepared.squad;
        const investigators = variant === 'mentor-first' ? [leaderId, first.id]
          : variant === 'student-first' ? [first.id, leaderId] : [first.id, second.id];
        for (const [index, mode] of creditSamples[contract].checks.entries()) {
          atStop = checked(resolveRouteNode(atStop, {mode, actorId: investigators[index]}, node.id));
        }
      }
      const [first, second] = prepared.squad;
      const drillPair = variant === 'mentor-first' ? [leaderId, first.id]
        : variant === 'student-first' ? [first.id, leaderId] : [first.id, second.id];
      const choice = node.id === drillSite?.id
        ? {mode: 'trail-knots', fromId: drillPair[0], towardId: drillPair[1]}
        : {mode:['midpoint','herbSurvey'].includes(node.event) ? 'leave' : 'skip'};
      const resolved = resolveRouteNode(atStop, choice, node.id);
      if (!resolved.ok) return run;
      const dismissed = dismissRouteOutcome(resolved.run);
      if (!dismissed.ok) return run;
      next = dismissed.run;
    }
    return run;
  }
  if (activity !== 'recovery' && activity !== 'transfer') return run;

  // Enter a real reachable Recovery stop in this disposable sample. Keep the
  // ordinary route opening if a contract has no compatible second-stage rest.
  const route = routeFieldState(run)?.routeMap;
  const rest = route?.nodes.find(node => node.stage === 2 && node.event === 'rest');
  const approaches = rest && route.nodes.filter(node => node.stage === 1 && node.next.includes(rest.id)
    && routeStatus(route, node) === 'Reachable');
  const approach = approaches?.find(node => node.lane === 1) || approaches?.[0];
  if (!approach) {
    if (activity !== 'transfer') return run;
    // The launch fixture must always have an inspectable safe stop. Use the
    // regular route resolver on a disposable first-stage clearing if needed.
    const node=route?.nodes.find(n=>n.stage===1 && routeStatus(route,n)==='Reachable');
    if (!node) return run;
    node.event='rest';
    const akira=routeFieldState(run).actors.find(a=>a.id===prepared.squad[2].id);
    if (akira) akira.hp=0;
    return checked(enterRouteNode(run,node.id));
  }
  const entered = enterRouteNode(run, approach.id);
  if (!entered.ok) return run;
  const skipped = resolveRouteNode(entered.run, { mode: 'skip' }, approach.id);
  if (!skipped.ok) return run;
  const dismissed = dismissRouteOutcome(skipped.run);
  if (!dismissed.ok) return run;

  const next = dismissed.run;
  const actors = routeFieldState(next).actors;
  const students = actors.filter(actor => actor.id !== leaderId);
  const conditions = [
    [actors.find(actor => actor.id === leaderId), 29, 12, 12],
    [students[0], 4, 3, 3],
    [students[1], 0, 0, 0],
    [students[2], 0, 39, 20, true],
  ];
  for (const [actor, missingHp, missingChakra, fatigue, incapacitated] of conditions) {
    if (!actor) continue;
    actor.hp = incapacitated ? 0 : Math.max(0, Math.min(actor.maxHp, actor.maxHp - missingHp));
    actor.chakra = Math.max(0, Math.min(actor.maxChakra, actor.maxChakra - missingChakra));
    const development = actor.id === leaderId ? next.jonin
      : next.squad.find(student => student.id === actor.id)?.development;
    if (development) development.fatigue = fatigue;
  }
  const recovery = enterRouteNode(next, rest.id);
  return recovery.ok ? recovery.run : run;
}

// A deliberately crowded receipt in the isolated route preview. Collect the
// sample items with real pack transactions before applying return vitals.
function addDebriefStress(run, contract, slots) {
  const inventory=['field-medicine','concentrated-ration','smoke-bomb','stabilizing-salve','explosive-tag','first-aid-kit','chakra-ration'];
  for(const [i,id] of inventory.slice(0,slots).entries()){
    const field=routeFieldState(run);
    const carrier=field.actors.find(actor=>actor.hp>0&&carriedCount(carriedFindPack(field,actor.id))<carrierLimit(actor.id));
    if(!carrier)throw new Error('Debrief test fixture has no spare pack slot');
    const drop={id:'ledger-stress-find-'+i,channel:'field',rarity:'Common',items:{[id]:1},label:FIELD_ITEM_LIBRARY[id].label+' ×1'};
    const offered=offerFieldFind(field,drop);
    const activeMission={...run.missions.activeMission,[contract]:offered};
    run=checked(decideFieldFind({...run,missions:{...run.missions,activeMission}},{findId:drop.id,mode:'collect',actorId:carrier.id}));
  }
  const fields=routeFieldState(run), [sumi,yuzu,akira]=run.squad.map(member=>fields.actors.find(actor=>actor.id===member.id));
  if(sumi){
    sumi.hp=Math.max(1,Math.floor(sumi.maxHp*.28));
    sumi.chakra=Math.floor(sumi.maxChakra*.44);
    sumi.fatigue=44;
  }
  if(yuzu){
    yuzu.hp=0;
    yuzu.chakra=Math.floor(yuzu.maxChakra*.23);
    yuzu.fatigue=65;
    yuzu.medicalEvidence={injury:{severity:'critical',reason:'knocked-out'}};
  }
  if(akira){
    akira.hp=Math.ceil(akira.maxHp*.62);
    akira.fatigue=34;
    akira.medicalEvidence={injury:{severity:'severe',reason:'serious-bleed'}};
  }
  return run;
}

function debriefSample(contract, singleFind, stressDebrief) {
  const entered=deployedSample(contract,'chest',null,singleFind?'Bronze':'Silver',singleFind?null:'signature');
  const nodeId=waysideStops.chest;
  const roster=routeFieldState(entered).actors;
  const opener=roster.find(a=>a.id===entered.squad[0]?.id)||roster[0];
  const carrier=roster.find(a=>a.id===entered.squad[2]?.id)||opener;
  const opened=checked(resolveRouteNode(entered,{mode:'open-chest',actorId:opener.id},nodeId));
  const find=routeFieldState(opened).pendingFinds[0];
  const packed=checked(decideFieldFind(opened,{findId:find.id,mode:'collect',actorId:carrier.id}));
  const route=checked(dismissRouteOutcome(packed));
  const packedRows=Object.keys(findPackItems(find)).length;
  return checked(withdrawRoute(stressDebrief?addDebriefStress(route,contract,8-packedRows):route));
}

function RoutePlaytest({ contract, activity, variant, care, tier, chestRevealDirection, lootSample, showRestGear, threeSlots, classicChest, assignChest, recordStyle, transferPanel, transferLayout, classicDebrief, classicSalvage, salvageBundle, salvageStudy, singleFind, stressDebrief, silverBalance, lootStyle, goldBalance, goldSeed, legacyGold }) {
  const silverMode = silverStudyMode(activity, tier, silverBalance || (lootStyle ? 'proposed' : null));
  const sample=()=>activity==='debrief'?debriefSample(contract,singleFind&&!stressDebrief,stressDebrief):deployedSample(contract,activity,variant,tier,lootSample,showRestGear,threeSlots,silverMode,{balance:goldBalance,seed:goldSeed,legacy:legacyGold},salvageBundle,salvageStudy);
  const [run, setRun] = useState(sample);
  const studyActive = goldStudyCase(lootSample);
  const goldStudy = activity === 'chest' && tier === 'Gold' && studyActive
    ? {nodeId:waysideStops.chest, odds:goldStudyOdds(contract,goldBalance), summary:goldStudySummary(goldBalance)} : null;
  const route = silverMode ? routeFieldState(run)?.routeMap : null;
  const silverStudy = route ? {mode:silverMode, odds:silverStudyOdds(route.version, cacheLootContext(run.missions?.activeMission, route), silverMode)} : null;
  const chestPresentation=activity==='chest'?{nodeId:waysideStops.chest,isolated:true,style:recordStyle,
    classicPacking:classicChest,assignGold:assignChest,silverStudy,lootStyle}:null;
  const latestRun = useRef(run);
  const checkpoint = useRef(null);
  const [combat, setCombat] = useState(null);
  const [paused, setPaused] = useState(false);
  const [bingo, setBingo] = useState(false);
  const change = next => { latestRun.current = next; setRun(next); };
  const exit = () => window.location.assign(import.meta.env.BASE_URL);

  const keepCheckpoint = useCallback(snapshot => {
    if (snapshot?.battle?.winner || snapshot?.battle?.chartedMovePreview ||
        !matchesActiveMissionCombat(latestRun.current, snapshot?.battle?.missionEncounter)) return;
    checkpoint.current = snapshot;
  }, []);
  const openCombat = next => {
    const spec = activeMissionCombatSpec(next);
    // These sample contracts use the regular non-charted mission encounters.
    // Do not enter an unrelated battle or its campaign preference paths.
    if (!spec || spec.chartedMapId || !['herb-v28', 'mutant-cat'].includes(spec.kind)) return;
    change(next);
    const saved = checkpoint.current;
    setCombat({ run: next, checkpoint: matchesActiveMissionCombat(next, saved?.battle?.missionEncounter) ? saved : null });
  };
  const finishCombat = report => {
    let next = latestRun.current;
    if (!canApplyCombatReport(next, report)) return null;
    const growth = applyCombatGrowth(next, report, { day: next.day });
    next = growth.applied ? applyDevelopmentTelemetry(growth.run, report) : growth.run;
    next = applyCombatRelationshipEvents(next, report);
    next = recordCombatRelationshipSeeds(updateMissionResourcesFromCombatReport(next, report), report);
    change(report.missionEncounterKind === 'mutant-cat' ? applyCatCombatResult(next, report) : applyHerbCombatResult(next, report));
    checkpoint.current = null;
    return growth.summary;
  };
  const restart = () => {
    checkpoint.current = null;
    setPaused(false);
    change(sample());
  };

  if (!run.missions.activeMission && run.lastMissionReport?.acknowledged) return <main className="dv14-root">
    <section className="dv14-shell" aria-label="Field route playtest complete">
      <header className="dv14-header"><h1>Field route playtest complete</h1><button type="button" onClick={exit}>Return to game</button></header>
      <div className="dv14-content"><p>Your sample report is complete. No campaign progress, supplies or rewards were saved.</p>
        <button type="button" onClick={restart}>Start the sample again</button>
      </div>
    </section>
  </main>;

  return <>
    {combat ? <MissionAwareCombatSandbox run={combat.run} initialCheckpoint={combat.checkpoint}
      onClose={() => setCombat(null)} onCheckpoint={keepCheckpoint} onCombatComplete={finishCombat}
      onAnalyze={snapshot => change(recordBingoBookAnalysis(latestRun.current, snapshot))} />
      : <FieldFirstAidPreviewCare.Provider value={activity === 'aid' ? care : null}>
          <SupplyTransferPreviewContext.Provider value={activity === 'transfer' ? {onChange:change, autoOpen:transferPanel, layout:transferLayout} : null}>
          <GoldCacheStudyContext.Provider value={goldStudy}>
          <ChestPresentationContext.Provider value={chestPresentation}>
            <MissionBoard run={run} onChange={change} onClose={() => setPaused(true)} chestRevealDirection={chestRevealDirection} classicDebrief={classicDebrief} classicSalvage={classicSalvage}
              onOpenCombat={openCombat} onOpenBingoBook={() => setBingo(true)} />
          </ChestPresentationContext.Provider>
          </GoldCacheStudyContext.Provider>
          </SupplyTransferPreviewContext.Provider>
        </FieldFirstAidPreviewCare.Provider>}
    {paused && <PreviewDialog label="Field route paused" onClose={() => setPaused(false)}>
      {close => <>
        <header className="picker-header"><div className="picker-heading">
          <p className="picker-slot">Field route · Preview</p><h2>Field route paused</h2>
          <p className="picker-description">Resume to return to your current position and supplies. Leaving this page ends the sample without changing your campaign.</p>
        </div></header>
        <footer className="picker-footer">
          <button type="button" className="picker-remove" onClick={exit}>Return to game</button>
          <button type="button" className="picker-cancel" onClick={close}>Resume field route</button>
        </footer>
      </>}
    </PreviewDialog>}
    {bingo && <PreviewDialog large label="Bingo Book" onClose={() => setBingo(false)}>
      {close => <BingoBook run={run} onClose={close} />}
    </PreviewDialog>}
  </>;
}

export default function MissionPreparationPreview() {
  const params = new URLSearchParams(window.location.search);
  if(params.get('step')==='route'&&params.get('activity')==='salvage'&&params.get('viewport')==='wide'){
    const embedded=new URLSearchParams(params);
    embedded.delete('viewport');
    return <main aria-label="Wide Field Salvage preview" style={{position:'fixed',inset:0,display:'grid',placeItems:'center',background:'#0a1420'}}>
      <iframe title="Wide Field Salvage" src={'?'+embedded.toString()} width={1917} height={944}
        style={{display:'block',width:'100%',height:'auto',aspectRatio:'1917 / 944',maxHeight:'100%',border:0}}/>
    </main>;
  }
  if(params.get('step')==='route'&&params.get('activity')==='debrief'&&params.get('debrief')==='stress'&&params.get('viewport')==='compact'){
    const embedded=new URLSearchParams(params);
    embedded.delete('viewport');
    return <main aria-label="Compact desktop preview" style={{position:'fixed',inset:0,display:'grid',alignContent:'center',justifyItems:'center',
      gap:8,padding:12,overflow:'auto',background:'#0a131e',color:'#f4dfad',font:'600 14px/1.2 system-ui,sans-serif'}}>
      <p style={{margin:0}}>Mission Ledger · 1024 × 600 desktop test</p>
      <iframe title="1024 × 600 Mission Ledger" src={'?'+embedded.toString()} width={1024} height={600}
        style={{display:'block',boxSizing:'content-box',maxWidth:'calc(100% - 2px)',border:'1px solid #9a7844'}}/>
    </main>;
  }
  return params.get('step') === 'route'
    ? <RoutePlaytest contract={params.get('contract') === 'cat' ? 'cat' : 'herb'}
        activity={['recovery', 'transfer', 'elemental', 'hands', 'sparring', 'aid', 'chest', 'key', 'debrief', 'salvage', ...Object.keys(featuredEncounters)].includes(params.get('activity')) ? params.get('activity') : null}
        variant={['coached','ko','missing','full','near-full','drill','mentor-first','student-first','source'].includes(params.get('state')) ? params.get('state') : null}
        tier={KEY_TIERS.find(tier => tier.toLowerCase() === params.get('tier')?.toLowerCase()) || 'Bronze'}
        chestRevealDirection={parseChestRevealDirection(params.get('reveal'))}
        lootSample={params.get('loot')}
        goldBalance={params.get('gold-study')}
        goldSeed={params.get('gold-seed')}
        legacyGold={params.get('gold-rules') === 'legacy'}
        silverBalance={params.get('silver-study')}
        lootStyle={chestPreviewStyle(params.get('chest-style'))}
        threeSlots={params.get('bundle') === '3'}
        assignChest={params.get('controls') === 'assign'}
        recordStyle={['compare','classic'].includes(params.get('record')) ? params.get('record') : 'ink'}
        classicChest={params.get('layout') === 'classic'}
        classicDebrief={params.get('debrief') === 'classic'}
        classicSalvage={params.get('salvage') === 'classic'}
        salvageBundle={params.get('salvage') === 'bundle'}
        salvageStudy={params.get('salvage-study')}
        singleFind={params.get('finds') === 'one'}
        stressDebrief={params.get('debrief') === 'stress'}
        transferPanel={params.get('panel') === 'transfer'}
        transferLayout={['twin','manifest'].includes(params.get('layout')) ? params.get('layout') : 'grid'}
        showRestGear={params.get('gear') === 'passives'}
        care={['bandage','medical','learn'].includes(params.get('care')) ? params.get('care') : null} />
    : <PreparationPlaytest params={params} />;
}
