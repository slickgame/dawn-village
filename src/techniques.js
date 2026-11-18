import {TOOL_ACTIONS} from './ninjaTools.js';
import {SEALING_ACTIONS} from './sealing.js';
import {SENSORY_ACTIONS} from './sensory.js';
import {PUPPET_ACTIONS} from './puppetry.js';
import {CHAKRA_THREAD} from './chakraThread.js';
import {FIRE_ACTIONS} from './fireTechniques.js';
import {TERRAIN_ACTIONS} from './elementalTerrain.js';
import {DEFLECTION_CURRENT} from './windDefense.js';
import {WIND_ACTIONS} from './windTechniques.js';
import {GENJUTSU_PREREQUISITE_ACTIONS} from './genjutsuPrerequisites.js';
import {WALL_ACTIONS} from './bandWalls.js';
import {CHAKRA_GUARD} from './chakraDefense.js';
import {LIGHTNING_PREREQUISITE_ACTIONS} from './lightningPrerequisites.js';
import {MEDICAL_ACTIONS} from './medicalCatalogue.js';
import {DISCIPLINE_ACTIONS} from './disciplineExpansion.js';
import {BODY_FLICKER_ACTIONS, BURST_STEP} from './bodyFlicker.js';
import {CANONICAL_TAIJUTSU_DEFENSE, LOW_SWEEP} from './canonicalTaijutsuDefense.js';
import {CANONICAL_WEAPON_ARTS} from './canonicalWeaponArts.js';
import {CANONICAL_TAIJUTSU} from './canonicalTaijutsu.js';
import {CANONICAL_GENJUTSU} from './canonicalGenjutsu.js';
import {CANONICAL_MEDICAL_SUPPORT} from './canonicalMedicalSupport.js';
import {CANONICAL_MEDICAL_PRECISION} from './medicalPrecision.js';
import {STARTER_STUDIES} from './starterCurriculum.js';
import {
  basicEquipmentTechniqueLabels,
  equipmentCapabilities,
  equipmentLabels as loadoutEquipmentLabels
} from './equipment.js';

export const FIGHT_CATEGORY_ORDER = [
  'Taijutsu',
  'Ninjutsu',
  'Genjutsu',
  'Weapon Arts',
  'Medical',
  'Special'
];

export const ELEMENTS = ['Fire', 'Water', 'Wind', 'Earth', 'Lightning'];

export const NATURE_STARTER_TECHNIQUES = {
  Fire: 'Ember Shot',
  Water: 'Water Bullet',
  Wind: 'Wind Cutter',
  Earth: 'Stone Spear',
  Lightning: 'Spark Needle'
};

export const NATURE_PACKAGES = {
  Fire: ['Ember Shot', 'Cinder Veil'],
  Water: ['Water Bullet', 'Flowing Guard'],
  Wind: ['Wind Cutter', 'Gale Step'],
  Earth: ['Stone Spear', 'Earthen Guard'],
  Lightning: ['Spark Needle', 'Flash Step']
};

const action = ({
  id,
  label,
  sourceId,
  sourceName,
  category,
  type = category,
  tags = [],
  cost = 0,
  basePower = 0,
  accuracyBase = 92,
  formula = 'taijutsu',
  targetType = 'enemy',
  pose = 'taijutsu',
  description,
  effect = null,
  debuff = null,
  requiredEquipment = [],
  combatUsable = true,
  element = null,
  rank = null,
  weaponSkill = null,
  cooldown = 0,
  cure = null,
  buff = null,
  material = null,
  area = false,
  maxTargets = 1,
  damageScale = null
}) => ({
  id,
  label,
  ...(sourceId ? { sourceId, sourceName: sourceName || label } : {}),
  menu: category === 'Tactics' ? 'Tactics' : 'Fight',
  tab: category,
  category,
  type,
  tags,
  cost,
  basePower,
  accuracyBase,
  formula,
  targetType,
  pose,
  description,
  effect,
  debuff,
  requiredEquipment,
  combatUsable,
  element,
  rank,
  weaponSkill,
  cooldown,
  cure,
  buff,
  material,
  area,
  maxTargets,
  ...(damageScale == null ? {} : {damageScale})
});

export const TECHNIQUE_LIBRARY = {
  'Dust Marker': action({id:'dust-marker',label:'Dust Marker',category:'Weapon Arts',rank:'D',cost:0,cooldown:2,basePower:0,accuracyBase:92,formula:'weapon',pose:'ranged',material:'marking-sachet',tags:['Fieldcraft','Ranged'],debuff:{label:'Dust Mark',baseChance:100},description:'Throw one Marking Sachet. A landed dry hit marks one enemy without damage. The next allied damaging weapon projectile gains 10 accuracy points within two target turns; shares Accuracy Up and Call the Opening, never stacks. Misses and clones spend the sachet. An eligible marked projectile spends the mark even on a miss or Substitution; the zero-damage marker does not trigger Substitution. Water/Wet washes the mark away. Learn through Steady Aim practice.'}),
  'Paper Skitter': action({id:'paper-skitter',label:'Paper Skitter',category:'Ninjutsu',rank:'D',cost:4,cooldown:2,basePower:0,accuracyBase:92,formula:'ninjutsu',pose:'ninjutsu',material:'paper-prop',tags:['Ninjutsu','Ranged','Visual'],debuff:{label:'Accuracy Down',baseChance:35,options:{consumeOnAttack:true,sourceTag:'paper'}},description:'Move one carried Paper Prop with chakra to distract a seeing enemy. No damage; 35% chance on a landed distraction of physical Accuracy Down, minus 15 points on its next attack within two own turns. Clear Sight cures it; Genjutsu Release and Clearing Gust do not. No autonomous creature or remote vision. One prop is spent on misses and diversion. Learn through Chakra Padding practice.'}),
  'Bitterleaf Flick': action({id:'bitterleaf-flick',label:'Bitterleaf Flick',category:'Weapon Arts',rank:'D',cost:0,cooldown:3,basePower:4,damageScale:.25,accuracyBase:92,formula:'weapon',pose:'ranged',material:'bitterleaf-packet',tags:['Fieldcraft','Ranged'],debuff:{label:'Poison',baseChance:35},description:'Throw one prepared Bitterleaf Packet for a light setup hit and 35% chance of Poison lasting four target turns. Poison Purge cures it. The packet is spent on misses and diversion; no kunai, senbon or quest silverleaf is used. Requires herb-field insight and four paid daily handling lessons to learn through Field Service. Learning this throw grants no medical skill or mastery.'}),
  'Clearing Gust': action({id:'clearing-gust',label:'Clearing Gust',category:'Ninjutsu',rank:'D',element:'Wind',cost:4,cooldown:2,targetType:'ally',formula:'support',pose:'ninjutsu',effect:'clearing-gust',tags:['Ninjutsu','Support'],description:'Clear one explicitly smoke- or dust-sourced Accuracy Down from a conscious ally, including yourself. No damage or healing. Cannot cure illusions, eye injury, herbal irritation, lightning disruption or untagged penalties. Costs 4 chakra and one action.'}),
  'Quiet Footfall': action({id:'quiet-footfall',label:'Quiet Footfall',category:'Ninjutsu',rank:'D',cost:4,cooldown:2,targetType:'enemy',formula:'support',pose:'ninjutsu',effect:'quiet-footfall',tags:['Ninjutsu','Support'],description:'Choose one enemy observer. Its next direct attack against you loses 10 accuracy points within two observer turns. Spends your action; no damage or invisibility. Attacking breaks the preparation, even on a miss. Area attacks and attacks on other allies bypass it. Shares the targeted accuracy penalty with Minor Veil; stronger penalties stay intact.'}),
  'Call the Opening': action({id:'call-the-opening',label:'Call the Opening',category:'Taijutsu',rank:'D',cost:0,cooldown:3,targetType:'enemy',formula:'support',pose:'guard',effect:'call-opening',tags:['Teamwork','Support'],description:'After personally using Analyze on this enemy during this battle, spend an action calling its opening. The next damaging technique by another ally against it gains 10 accuracy points before the 99% cap, within two target turns. No damage or extra attack. Misses, clones and Substitution spend the call. Shares Accuracy Up: bonuses do not stack. Items and the caller cannot consume it.'}),

  'Low Feint': action({id:'low-feint',label:'Low Feint',category:'Taijutsu',rank:'D',cost:0,cooldown:2,basePower:5,accuracyBase:94,tags:['Taijutsu','Melee','Control'],debuff:{label:'Defense Down',baseChance:40,options:{turns:1}},description:'A quarter-strength setup hit with a resisted 40% base chance of Defense Down: 15% more incoming direct damage for one target turn. No Off-Balance or automatic interrupt. Does not stack with an Off-Balance opening or shorten an existing longer Defense Down. Guard Recovery cures it.'}),
  'Covering Retreat': action({id:'covering-retreat',label:'Covering Retreat',category:'Taijutsu',rank:'D',cost:0,cooldown:3,targetType:'ally',formula:'support',pose:'guard',effect:'buff',buff:{id:'defense-up',contactOnly:true,turns:1},description:'Spend your action to cover another conscious ally until the start of their next turn. Reduce direct contact physical technique damage by 15%. Projectiles, ninjutsu, area damage, Burn and Poison bypass it. Shares Defense Up; preserves broader Chakra Padding. No healing, damage, Guard preparation or extra turn.'}),
  'Anchored Step': action({id:'anchored-step',label:'Anchored Step',category:'Ninjutsu',rank:'D',cost:4,cooldown:2,targetType:'self',formula:'support',pose:'ninjutsu',effect:'buff',buff:{id:'slow-ward',turns:1},description:'Spend your action to clear ordinary physical Off-Balance and block one successful physical Slow application through the end of your next own turn. Can prepare while balanced. Does not cure existing Slow, injuries or illusions, block damage, or resist chakra Slow, Chill or Freeze. No extra action.'}),
  'Low Berm': action({id:'low-berm',label:'Low Berm',category:'Ninjutsu',rank:'D',element:'Earth',cost:5,cooldown:3,targetType:'ally',formula:'support',pose:'ninjutsu',effect:'buff',buff:{id:'defense-up',projectileOnly:true,turns:2},description:'Protect one conscious ally from the next damaging ranged projectile hit: 15% less damage, then cover is spent. Expires after two recipient turns. Contact and area attacks bypass it. Shares Defense Up with Chakra Padding; no stacking or elemental armor. Misses, clones and successful Substitution preserve cover.'}),
  'Swaying Floor': action({id:'swaying-floor',label:'Swaying Floor',category:'Genjutsu',rank:'D',cost:5,cooldown:3,basePower:0,accuracyBase:90,formula:'genjutsu',pose:'ninjutsu',tags:['Genjutsu','Visual','Disruption'],debuff:{label:'Off-Balance',baseChance:35},description:'A sight-based false-floor illusion with no direct damage. Resisted 35% base chance of illusion-sourced Off-Balance for one target turn. A successful application can interrupt a pending cast through the existing resistance check; interruption is not guaranteed. Repeat exposure improves resistance. Genjutsu Release counters it; physical recovery and Footing do not. No real terrain change or forced skipped turn.'}),
  'Heavy Sleeves': action({id:'heavy-sleeves',label:'Heavy Sleeves',category:'Genjutsu',rank:'D',cost:5,cooldown:2,basePower:0,accuracyBase:90,formula:'genjutsu',pose:'ninjutsu',tags:['Genjutsu','Visual','Disruption'],debuff:{label:'Damage Output Decrease',baseChance:40,options:{consumeOnAttack:true}},description:'A sight-based illusion with no direct damage. Resisted 40% base chance to reduce the next damaging technique by 15%, expiring within two target turns. Physical and chakra attacks are affected; misses and clone diversion spend the penalty. Repeat exposure improves resistance. Genjutsu Release removes it; Strength Recovery does not.'}),
  'Prepared Draw': action({id:'prepared-draw',label:'Prepared Draw',category:'Weapon Arts',rank:'D',cost:0,cooldown:3,targetType:'self',formula:'support',pose:'guard',effect:'buff',weaponSkill:'Blade',requiredEquipment:['Sword'],tags:['Kenjutsu','Sword'],buff:{id:'accuracy-up',swordOnly:true,turns:2},description:'Prepare the next damaging sword command: +10 accuracy points before the cap, within two own turns. No extra strike. Misses or clone diversion consume it. Shares Accuracy Up with Steady Aim; no stacking. Requires an equipped sword.'}),
  'Double Needle': action({id:'double-needle',label:'Double Needle',category:'Weapon Arts',rank:'D',cost:0,cooldown:2,basePower:6,accuracyBase:96,formula:'weapon',pose:'ranged',weaponSkill:'Senbon',requiredEquipment:['Senbon'],tags:['Bukijutsu','Senbon','Ranged','Precision','Control'],debuff:{label:'Slow',baseChance:60},description:'Commit two carried senbon in one attack sequence. Half-strength setup damage and one resisted 60% base Slow chance for two target turns. One hit roll and one status roll, not two. Both needles are spent on a miss, clone diversion or Substitution.'}),
  'Rallying Signal': action({id:'rallying-signal',label:'Rallying Signal',category:'Taijutsu',rank:'D',cost:0,cooldown:3,targetType:'ally',formula:'support',pose:'guard',effect:'cure',cure:'off-balance',description:'Spend your turn warning another conscious ally back into balance. Removes ordinary non-illusion Off-Balance, but not injury-sourced imbalance. No healing, Footing protection, extra action or chakra cost. Cannot target yourself.'}),
  'Soot Wisp': action({id:'soot-wisp',label:'Soot Wisp',category:'Ninjutsu',rank:'D',element:'Fire',cost:4,cooldown:2,basePower:0,accuracyBase:94,formula:'ninjutsu',pose:'ninjutsu',tags:['Ninjutsu','Ranged'],debuff:{label:'Accuracy Down',baseChance:40,options:{consumeOnAttack:true,sourceTag:'smoke'}},description:'No damage or Burn. A resisted 40% base chance reduces the target’s next attack accuracy by 15 points within two own turns. Wet blocks the effect and is consumed. Clear Sight cures it; Genjutsu Release does not.'}),
  'Spark Flinch': action({id:'spark-flinch',label:'Spark Flinch',category:'Ninjutsu',rank:'D',element:'Lightning',cost:5,cooldown:2,basePower:3,accuracyBase:92,formula:'ninjutsu',pose:'ninjutsu',tags:['Ninjutsu','Ranged'],debuff:{label:'Accuracy Down',baseChance:35,options:{consumeOnAttack:true}},description:'A restrained ranged setup hit with a resisted 35% base chance of next-attack Accuracy Down, expiring within two own turns. Wet increases damage by 20% and is consumed, without raising status odds. No Paralysis. Clear Sight cures the penalty.'}),
  'Firm Grip': action({id:'firm-grip',label:'Firm Grip',category:'Medical',rank:'D',cost:5,cooldown:2,targetType:'ally',formula:'support',pose:'ninjutsu',effect:'buff',buff:{id:'damage-up',physicalOnly:true,power:.1,turns:2},description:'One conscious ally gains 10% direct physical damage for two recipient turns. No healing or ninjutsu boost. Shares Damage Up; stronger Chakra Reinforcement is preserved, not stacked or extended.'}),
  'Kindling Touch': action({id:'kindling-touch',label:'Kindling Touch',category:'Ninjutsu',rank:'D',element:'Fire',cost:4,cooldown:2,basePower:3,accuracyBase:92,formula:'ninjutsu',pose:'taijutsu',tags:['Ninjutsu','Melee'],debuff:{label:'Burn',baseChance:55},description:'A small contact setup hit with a resisted 55% base chance of Burn. Wet suppresses Burn on this hit, reduces Fire damage and is consumed. Requires contact reach; no area damage.'}),
  'Ankle Wash': action({id:'ankle-wash',label:'Ankle Wash',category:'Ninjutsu',rank:'D',element:'Water',cost:5,cooldown:2,basePower:3,accuracyBase:92,formula:'ninjutsu',pose:'ninjutsu',tags:['Ninjutsu','Grounded'],debuff:{label:'Slow',baseChance:30},description:'A low stream at one grounded target. Setup damage applies Wet and extinguishes Burn; a resisted 30% base chance applies two-turn Slow. Wet increases the next Lightning hit by 20%. Airborne targets are invalid.'}),
  'Crosswind Nudge': action({id:'crosswind-nudge',label:'Crosswind Nudge',category:'Ninjutsu',rank:'D',element:'Wind',cost:4,cooldown:2,targetType:'ally',formula:'support',pose:'ninjutsu',effect:'buff',buff:{id:'accuracy-up',projectileOnly:true,turns:2},tags:['Ninjutsu','Support'],description:'Guide one conscious ally’s next weapon projectile: +10 accuracy points before the normal cap, within two recipient turns. Does not stack with Steady Aim, boost damage or supply ammunition. Misses and clone diversion spend the benefit.'}),
  'Heel Pivot': action({id:'heel-pivot',label:'Heel Pivot',category:'Taijutsu',rank:'D',cost:0,cooldown:2,targetType:'self',formula:'support',pose:'guard',effect:'pivot',description:'Recover from physical Off-Balance and act again immediately. Footing blocks one new physical Off-Balance application before your next turn, not damage or illusions. No damage or chakra cost; does not advance turn time, conditions or casting. Cannot remove illusions. Two subsequent own turns of cooldown.'}),
  'Herbal Irritant': action({id:'herbal-irritant',label:'Herbal Irritant',category:'Weapon Arts',rank:'C',cost:0,cooldown:2,basePower:0,accuracyBase:90,formula:'weapon',pose:'ranged',material:'herbal-pouch',tags:['Fieldcraft','Ranged'],debuff:{label:'Accuracy Down',baseChance:70},description:'Release one prepared herbal pouch at one enemy. No direct damage; a landed exposure has a 70% chance to reduce accuracy by 15 points for two target turns. Guard blocks the powder and is spent. Clear Sight treats it. One pouch is spent even on a miss or clone diversion; no quest leaves are consumed.'}),
  'Shoulder Check': action({id:'shoulder-check',label:'Shoulder Check',category:'Taijutsu',rank:'D',cost:0,cooldown:2,basePower:4,accuracyBase:92,tags:['Taijutsu','Melee','Control'],debuff:{label:'Off-Balance',baseChance:35},description:'A light shoulder check with a resisted chance to create an Off-Balance opening or interrupt casting. Less damage than Straight Punch; Guard reduces the hit.'}),
  'Hilt Check': action({id:'hilt-check',label:'Hilt Check',category:'Weapon Arts',type:'Kenjutsu',rank:'D',cost:0,cooldown:2,basePower:5,accuracyBase:93,formula:'weapon',weaponSkill:'Blade',requiredEquipment:['Sword'],tags:['Kenjutsu','Sword','Melee','Control'],debuff:{label:'Off-Balance',baseChance:35},description:'A short strike with the sword hilt. Less damage than Basic Slash, with a chance of Off-Balance. Requires an equipped sword; no ammunition.'}),
  'Rinsing Stream': action({id:'rinsing-stream',label:'Rinsing Stream',category:'Ninjutsu',rank:'D',element:'Water',cost:4,cooldown:1,targetType:'ally',formula:'support',pose:'ninjutsu',effect:'rinse',description:'Extinguish physical Burn on one conscious ally and leave them Wet for three recipient turns. Wet increases the next Lightning hit by 20% and is consumed. No healing or Poison removal.'}),
  'Gravel Rise': action({id:'gravel-rise',label:'Gravel Rise',category:'Ninjutsu',rank:'D',element:'Earth',cost:5,cooldown:2,basePower:3,accuracyBase:90,formula:'ninjutsu',pose:'ninjutsu',tags:['Ninjutsu','Ranged','Grounded'],debuff:{label:'Off-Balance',baseChance:40},description:'Raise a shallow ripple of gravel under a grounded opponent. Low damage with a resisted chance of Off-Balance; no burial or impalement.'}),
  "Poison Purge": action({"id": "poison-purge", "label": "Poison Purge", "category": "Medical", "rank": "D", "cost": 5, "cooldown": 1, "targetType": "ally", "formula": "support", "pose": "ninjutsu", "effect": "cure", "description": "Remove ordinary Poison from one conscious ally. No HP healing.", "cure": "poison"}),
  "Warming Touch": action({"id": "warming-touch", "label": "Warming Touch", "category": "Medical", "rank": "D", "cost": 5, "cooldown": 1, "targetType": "ally", "formula": "support", "pose": "ninjutsu", "effect": "cure", "description": "Remove Chill from one conscious ally. Cannot dissolve substantial ice restraints.", "cure": "chill"}),
  'Genjutsu Release': action({
    id: 'genjutsu-release', sourceId: 'GEN-016', label: 'Genjutsu Release', category: 'Ninjutsu', rank: 'E',
    cost: 4, cooldown: 1, targetType: 'ally', formula: 'support', pose: 'ninjutsu', effect: 'release',
    description: 'Attempt to break one detected illusion on yourself or a conscious ally. A near success weakens the illusion. Physical conditions are unaffected.'
  }),
  "Chakra Reinforcement": action({"id": "chakra-reinforcement", "label": "Chakra Reinforcement", "category": "Ninjutsu", "rank": "D", "cost": 5, "cooldown": 3, "targetType": "self", "formula": "support", "pose": "ninjutsu", "effect": "buff", "description": "Reinforce physical strikes with chakra: +15% direct physical damage for two own turns.", "buff": {"id": "damage-up", "physicalOnly": true}}),
  "Steady Aim": action({"id": "steady-aim", "label": "Steady Aim", "category": "Weapon Arts", "rank": "D", "cost": 0, "cooldown": 2, "targetType": "self", "formula": "support", "pose": "taijutsu", "effect": "buff", "description": "Aim carefully: +10 accuracy on your next projectile attack within two own turns. The attack still spends its ammunition.", "buff": {"id": "accuracy-up", "projectileOnly": true, "turns": 2}}),
  "Quick Footwork": action({"id": "quick-footwork", "label": "Quick Footwork", "category": "Taijutsu", "rank": "D", "cost": 0, "cooldown": 3, "targetType": "self", "formula": "support", "pose": "taijutsu", "effect": "buff", "description": "Increase turn-meter fill speed by 20% for two own turns. No free action or permanent attribute gain.", "buff": {"id": "speed-up"}}),
  "Chakra Padding": action({"id": "chakra-padding", "label": "Chakra Padding", "category": "Ninjutsu", "rank": "D", "cost": 5, "cooldown": 3, "targetType": "self", "formula": "support", "pose": "ninjutsu", "effect": "buff", "description": "Reduce direct incoming damage by 15% for two own turns. Does not reduce Burn or Poison.", "buff": {"id": "defense-up"}}),
  "Muscle Support": action({"id": "muscle-support", "label": "Muscle Support", "category": "Medical", "rank": "D", "cost": 5, "cooldown": 2, "targetType": "ally", "formula": "support", "pose": "ninjutsu", "effect": "buff", "description": "Support a conscious ally\u2019s movement: +10% turn-meter fill speed for two recipient turns. No fatigue removal or permanent growth.", "buff": {"id": "speed-up", "power": 0.1}}),
  "Water Splash": action({"id": "water-splash", "label": "Water Splash", "category": "Ninjutsu", "rank": "D", "element": "Water", "cost": 4, "cooldown": 0, "basePower": 2, "accuracyBase": 92, "formula": "ninjutsu", "pose": "ninjutsu", "debuff": null, "tags": ["Ninjutsu", "Ranged"], "description": "A small direct splash. Very low damage; applies Wet and extinguishes Burn on a hit."}),
  "Cinder Flick": action({"id": "cinder-flick", "label": "Cinder Flick", "category": "Ninjutsu", "rank": "D", "element": "Fire", "cost": 5, "cooldown": 2, "basePower": 3, "accuracyBase": 92, "formula": "ninjutsu", "pose": "ninjutsu", "debuff": {"label": "Burn", "baseChance": 45}, "tags": ["Ninjutsu", "Ranged"], "description": "Light fire damage with a higher Burn chance than Ember Shot. Wet blocks this hit\u2019s Burn."}),
  "Static Pulse": action({"id": "static-pulse", "label": "Static Pulse", "category": "Ninjutsu", "rank": "D", "element": "Lightning", "cost": 5, "cooldown": 1, "basePower": 4, "accuracyBase": 92, "formula": "ninjutsu", "pose": "ninjutsu", "debuff": null, "tags": ["Ninjutsu", "Ranged"], "description": "A weak ranged lightning pulse. Exploits Wet for +20% damage and consumes it. No Paralysis."}),
  "Fan the Embers": action({"id": "fan-the-embers", "label": "Fan the Embers", "category": "Ninjutsu", "rank": "D", "element": "Wind", "cost": 5, "cooldown": 2, "basePower": 3, "accuracyBase": 92, "formula": "ninjutsu", "pose": "ninjutsu", "debuff": null, "tags": ["Ninjutsu", "Ranged"], "description": "A small gust accelerates one remaining Burn tick on a burning target, consuming that tick."}),
  "Drowsy Whisper": action({"id": "drowsy-whisper", "label": "Drowsy Whisper", "category": "Genjutsu", "rank": "D", "element": null, "cost": 6, "cooldown": 3, "basePower": 0, "accuracyBase": 92, "formula": "genjutsu", "pose": "ninjutsu", "debuff": {"label": "Sleep", "baseChance": 30}, "tags": ["Genjutsu", "Ranged"], "description": "A resisted auditory illusion. No damage; may cost one action unless awakened. Shared protection prevents repeated action denial."}),
  "Numbing Touch": action({"id": "numbing-touch", "label": "Numbing Touch", "category": "Medical", "rank": "D", "element": null, "cost": 5, "cooldown": 2, "basePower": 2, "accuracyBase": 92, "formula": "ninjutsu", "pose": "ninjutsu", "debuff": {"label": "Slow", "baseChance": 40}, "tags": ["Medical", "Melee"], "description": "A precise contact application with very low damage and a chance of two-turn Slow. No lasting nerve injury."}),
  "Poisoned Senbon": action({"id": "poisoned-senbon", "label": "Poisoned Senbon", "category": "Weapon Arts", "rank": "D", "element": null, "cost": 0, "cooldown": 2, "basePower": 4, "accuracyBase": 92, "formula": "weapon", "pose": "ninjutsu", "debuff": {"label": "Poison", "baseChance": 45}, "tags": ["Weapon Arts", "Ranged"], "description": "One prepared senbon with ordinary poison. Spends one senbon and one carried Poison Dose, including misses.", "requiredEquipment": ["Senbon"], "weaponSkill": "Senbon", "material": "poison-dose"}),
  'Steadying Touch': action({id:'steadying-touch',label:'Steadying Touch',category:'Medical',rank:'D',cost:5,cooldown:1,targetType:'ally',formula:'support',pose:'ninjutsu',effect:'cure',cure:'off-balance',description:'Remove the matching physical condition from one conscious ally. No HP healing; cannot remove Genjutsu.'}),
  'Guard Recovery': action({id:'guard-recovery',label:'Guard Recovery',category:'Medical',rank:'D',cost:5,cooldown:1,targetType:'ally',formula:'support',pose:'ninjutsu',effect:'cure',cure:'defense-down',description:'Remove the matching physical condition from one conscious ally. No HP healing; cannot remove Genjutsu.'}),
  'Mobility Recovery': action({id:'mobility-recovery',label:'Mobility Recovery',category:'Medical',rank:'D',cost:5,cooldown:1,targetType:'ally',formula:'support',pose:'ninjutsu',effect:'cure',cure:'slow',description:'Remove the matching physical condition from one conscious ally. No HP healing; cannot remove Genjutsu.'}),
  'Strength Recovery': action({id:'strength-recovery',label:'Strength Recovery',category:'Medical',rank:'D',cost:5,cooldown:1,targetType:'ally',formula:'support',pose:'ninjutsu',effect:'cure',cure:'damage-down',description:'Remove the matching physical condition from one conscious ally. No HP healing; cannot remove Genjutsu.'}),
  'Clear Sight': action({id:'clear-sight',label:'Clear Sight',category:'Medical',rank:'D',cost:5,cooldown:1,targetType:'ally',formula:'support',pose:'ninjutsu',effect:'cure',cure:'accuracy-down',description:'Remove the matching physical condition from one conscious ally. No HP healing; cannot remove Genjutsu.'}),
  'Nerve Release': action({id:'nerve-release',label:'Nerve Release',category:'Medical',rank:'D',cost:5,cooldown:1,targetType:'ally',formula:'support',pose:'ninjutsu',effect:'cure',cure:'paralysis',description:'Remove the matching physical condition from one conscious ally. No HP healing; cannot remove Genjutsu.'}),
  'Burn Treatment': action({id:'burn-treatment',label:'Burn Treatment',category:'Medical',rank:'D',cost:5,cooldown:1,targetType:'ally',formula:'support',pose:'ninjutsu',effect:'cure',cure:'burn',description:'Remove the matching physical condition from one conscious ally. No HP healing; cannot remove Genjutsu.'}),
  'Water Jet': action({id:'water-jet',label:'Water Jet',category:'Ninjutsu',element:'Water',rank:'D',cost:8,basePower:9,accuracyBase:96,formula:'ninjutsu',pose:'ninjutsu',tags:['Ninjutsu','Water Release','Ranged','Precision'],description:'A narrow, reliable stream of water against one enemy. No knockback or area damage. For a Water-affinity student, every four recorded uses grant 25 learning toward Water Bullet.'}),
  'Focused Gust': action({id:'focused-gust',label:'Focused Gust',category:'Ninjutsu',element:'Wind',rank:'D',cost:8,basePower:8,accuracyBase:94,formula:'ninjutsu',pose:'ninjutsu',tags:['Ninjutsu','Wind Release','Ranged'],debuff:{label:'Off-Balance',baseChance:25},description:'A compact gust deals light damage with a chance to upset one enemy’s footing.'}),
  'Static Touch': action({id:'static-touch',label:'Static Touch',category:'Ninjutsu',element:'Lightning',rank:'D',cost:6,cooldown:3,basePower:7,damageScale:.25,accuracyBase:94,formula:'ninjutsu',pose:'ninjutsu',tags:['Ninjutsu','Lightning Release','Melee'],debuff:{label:'Paralysis',baseChance:30},description:'A restrained contact discharge at one-quarter attack value, including stat scaling. Resisted 30% base chance of Paralysis for four target turns; each eligible action has a 25% skip roll, never consecutive skips. Contact reach is required. Wet boosts damage, not status odds. Nerve Release cures it.'}),
  'Earthen Brace': action({id:'earthen-brace',label:'Earthen Brace',category:'Ninjutsu',element:'Earth',rank:'D',cost:6,targetType:'self',formula:'support',pose:'ninjutsu',effect:'veil',tags:['Ninjutsu','Earth Release','Defensive'],description:'Brace behind a low earth ridge, reducing the next clean hit. Does not restore chakra.'}),
  'Healing Palm': action({id:'healing-palm',label:'Healing Palm',category:'Medical',rank:'D',cost:10,basePower:20,targetType:'ally',formula:'support',pose:'ninjutsu',effect:'heal',tags:['Medical','Healing'],description:'Restore up to 20 HP to one conscious ally. Cannot revive, remove lasting injuries, or restore chakra.'}),
  'Mutant Cat Form: Swipe': action({id:'mutant-form-swipe',label:'Mutant Cat Form: Swipe',category:'Ninjutsu',cost:18,basePower:24,accuracyBase:88,formula:'ninjutsu',pose:'ninjutsu',rank:'C',tags:['Ninjutsu','Transformation'],description:'Briefly assume a giant cat form and deliver a diagonal claw strike, then revert. A learned imitation, not a permanent mutation.'}),
  'Mutant Cat Form: Intimidate': action({id:'mutant-form-intimidate',label:'Mutant Cat Form: Intimidate',category:'Ninjutsu',cost:14,basePower:3,accuracyBase:92,formula:'ninjutsu',pose:'ninjutsu',rank:'C',tags:['Ninjutsu','Transformation'],debuff:{label:'Damage Output Decrease',baseChance:85},description:'Briefly assume a giant cat form and roar, then revert. Light damage with a chance to reduce outgoing damage by 15% for two target turns. Does not alter turn order.'}),
  'Straight Punch': action({
    id: 'straight-punch', sourceId: 'TAI-001', sourceName: 'Straight Strike', label: 'Straight Punch', category: 'Taijutsu', cost: 0,
    basePower: 7, accuracyBase: 96, formula: 'taijutsu', pose: 'taijutsu', rank: 'E',
    tags: ['Taijutsu', 'Unarmed'],
    description: 'A simple zero-chakra strike. Reliable, direct, and always available while able to fight.'
  }),
  'Sweeping Kick': LOW_SWEEP,
  'Driving Strike': action({
    id: 'driving-strike', label: 'Driving Strike', category: 'Taijutsu', cost: 0, cooldown: 1,
    basePower: 12, accuracyBase: 90, formula: 'taijutsu', pose: 'taijutsu', rank: 'D',
    tags: ['Taijutsu', 'Unarmed', 'Power'],
    description: 'A committed forward strike that hits harder than a basic attack with a short recovery before it can be used again. Gains extra force against an Off-Balance target.'
  }),
  'Wrist Tap': action({id:'wrist-tap',label:'Wrist Tap',category:'Taijutsu',rank:'D',cost:0,cooldown:2,basePower:7,accuracyBase:94,tags:['Taijutsu','Melee','Control'],debuff:{label:'Damage Output Decrease',baseChance:35,options:{physicalOnly:true,consumeOnAttack:true}},description:'A light precision hit. A resisted 35% chance weakens the next physical attack by 15%, including a missed attack. Expires within two target turns. Does not weaken ninjutsu or drain chakra.'}),
  'Braced Thrust': action({id:'braced-thrust',label:'Braced Thrust',category:'Weapon Arts',rank:'D',cost:0,cooldown:2,basePower:9,accuracyBase:93,formula:'weapon',weaponSkill:'Staff',requiredEquipment:['Staff'],tags:['Weapon Arts','Staff','Melee'],description:'A staff strike with +15% damage while holding ordinary Guard. Commits that Guard even on a miss; chakra barriers and allied Protect are neither boosted nor spent. Requires a staff.'}),
  'Guard Break': action({
    id: 'guard-break', label: 'Guard Break', category: 'Taijutsu', cost: 0, cooldown: 3,
    basePower: 8, accuracyBase: 93, formula: 'taijutsu', pose: 'taijutsu', rank: 'D',
    tags: ['Taijutsu', 'Unarmed', 'Melee', 'Control'],
    
    description: 'A light contact strike at 60% of its stat-scaled attack value. Bypasses and removes ordinary Guard only on an actual damaging hit. Allied Protect and chakra preparations still mitigate the hit and are spent normally. Misses, clone diversion and successful Substitution do not break Guard. No Defense Down.'
  }),

  'Chakra Focus': action({
    id: 'chakra-focus', label: 'Chakra Focus', category: 'Ninjutsu', cost: 0, cooldown: 1,
    targetType: 'self', formula: 'support', pose: 'ninjutsu', effect: 'focus', rank: 'E',
    tags: ['Ninjutsu', 'Chakra Control'],
    description: 'Pause to deliberately circulate chakra. Restores up to 16 chakra; unavailable on the next own turn.'
  }),
  'Projected Strike': action({
    id: 'projected-strike', label: 'Projected Strike', category: 'Ninjutsu', cost: 9,
    basePower: 11, accuracyBase: 90, formula: 'ninjutsu', pose: 'ninjutsu', rank: 'D',
    tags: ['Ninjutsu', 'Chakra'],
    description: 'Project a compact burst of chakra at range.'
  }),
  'Chakra Burst': action({
    id: 'chakra-burst', label: 'Chakra Burst', category: 'Ninjutsu', cost: 12,
    basePower: 14, accuracyBase: 88, formula: 'ninjutsu', pose: 'ninjutsu', rank: 'D',
    tags: ['Ninjutsu', 'Chakra', 'Ranged'],
    description: 'A heavier ranged chakra attack with greater impact and a higher chakra cost.'
  }),

  'Ember Shot': action({
    id: 'ember-shot', label: 'Ember Shot', category: 'Ninjutsu', type: 'Fire Release', element: 'Fire', rank: 'D',
    cost: 10, basePower: 13, accuracyBase: 90, formula: 'ninjutsu', pose: 'ninjutsu',
    tags: ['Ninjutsu', 'Fire Release', 'Ranged'],
    debuff: {label:'Burn',baseChance:25},
    description: 'Launch a compact burst of flame that may inflict Burn for four target turns.'
  }),
  'Cinder Veil': action({
    id: 'cinder-veil', label: 'Cinder Veil', category: 'Ninjutsu', type: 'Fire Release', element: 'Fire', rank: 'D',
    cost: 8, targetType: 'self', formula: 'support', pose: 'ninjutsu', effect: 'veil',
    tags: ['Ninjutsu', 'Fire Release', 'Defensive'],
    description: 'Scatter heat and cinders around your position, obscuring the next clean attack against you.'
  }),
  'Water Bullet': action({
    id: 'water-bullet', label: 'Water Bullet', category: 'Ninjutsu', type: 'Water Release', element: 'Water', rank: 'D',
    cost: 9, basePower: 10, accuracyBase: 95, formula: 'ninjutsu', pose: 'ninjutsu',
    tags: ['Ninjutsu', 'Water Release', 'Ranged', 'Precision'],
    description: 'Fire a controlled bolt of water. It trades raw power for excellent reliability. A Water-affinity student with Ninjutsu 35 gains 25 learning toward both Slick Ground and Water Wall every four recorded uses.'
  }),
  'Flowing Guard': action({
    id: 'flowing-guard', label: 'Flowing Guard', category: 'Ninjutsu', type: 'Water Release', element: 'Water', rank: 'D',
    cost: 8, targetType: 'self', formula: 'support', pose: 'ninjutsu', effect: 'guard',
    tags: ['Ninjutsu', 'Water Release', 'Defensive'],
    description: 'Shape a brief current around your stance to soften the next incoming attack.'
  }),
  'Wind Cutter': action({
    id: 'wind-cutter', label: 'Wind Cutter', category: 'Ninjutsu', type: 'Wind Release', element: 'Wind', rank: 'D',
    cost: 10, basePower: 11, accuracyBase: 92, formula: 'ninjutsu', pose: 'ninjutsu',
    tags: ['Ninjutsu', 'Wind Release', 'Ranged', 'Control'],
    debuff: { label: 'Off-Balance', baseChance: 34 },
    description: 'Send a narrow cutting gust toward the target, with a chance to spoil their footing.'
  }),
  'Gale Step': action({
    id: 'gale-step', label: 'Gale Step', category: 'Ninjutsu', type: 'Wind Release', element: 'Wind', rank: 'D',
    cost: 7, targetType: 'self', formula: 'support', pose: 'ninjutsu', effect: 'veil',
    tags: ['Ninjutsu', 'Wind Release', 'Mobility', 'Defensive'],
    description: 'Use a sharp gust to break your movement line and make the next clean hit harder to land.'
  }),
  'Stone Spear': action({
    id: 'stone-spear', label: 'Stone Spear', category: 'Ninjutsu', type: 'Earth Release', element: 'Earth', rank: 'D',
    cost: 10, basePower: 12, accuracyBase: 89, formula: 'ninjutsu', pose: 'ninjutsu',
    tags: ['Ninjutsu', 'Earth Release', 'Ranged', 'Power'],
    description: 'Drive a short stone spike through the ground toward a target. Strong but less forgiving to aim.'
  }),
  'Earthen Guard': action({
    id: 'earthen-guard', label: 'Earthen Guard', category: 'Ninjutsu', type: 'Earth Release', element: 'Earth', rank: 'D',
    cost: 9, targetType: 'self', formula: 'support', pose: 'ninjutsu', effect: 'guard',
    tags: ['Ninjutsu', 'Earth Release', 'Defensive'],
    description: 'Raise a compact wall or ridge of earth to blunt the next incoming attack.'
  }),
  'Spark Needle': action({
    id: 'spark-needle', label: 'Spark Needle', category: 'Ninjutsu', type: 'Lightning Release', element: 'Lightning', rank: 'D',
    cost: 9, basePower: 10, accuracyBase: 93, formula: 'ninjutsu', pose: 'ninjutsu',
    tags: ['Ninjutsu', 'Lightning Release', 'Ranged', 'Disruption'],
    debuff: { label: 'Paralysis', baseChance: 20 },
    description: 'A ranged lightning pulse with a smaller chance to apply four target turns of Paralysis than Static Touch. It cannot force consecutive lost actions.'
  }),
  'Flash Step': action({
    id: 'flash-step', label: 'Flash Step', category: 'Ninjutsu', type: 'Lightning Release', element: 'Lightning', rank: 'D',
    cost: 8, targetType: 'self', formula: 'support', pose: 'ninjutsu', effect: 'veil',
    tags: ['Ninjutsu', 'Lightning Release', 'Mobility', 'Defensive'],
    description: 'Use a brief electrical burst to sharpen movement and make the next clean hit harder to land.'
  }),

  'False Sound': action({
    id: 'false-sound', label: 'False Sound', category: 'Genjutsu', cost: 5, cooldown: 1,
    basePower: 0, accuracyBase: 90, formula: 'genjutsu', pose: 'ninjutsu', rank: 'D',
    tags: ['Genjutsu', 'Auditory', 'Disruption'],
    debuff: { label: 'Accuracy Down', baseChance: 55 },
    description: 'Misdirect one hearing enemy with a false sound. No damage; after delivery, a separate Resolve/Perception contest can lower attack accuracy by 15 points for two target turns. Repeat exposure adds up to 30 points of resistance. Genjutsu Release counters it; Clear Sight cannot.'
  }),
  'Distracting Image': action({
    id: 'distracting-image', label: 'Distracting Image', category: 'Genjutsu', cost: 6, cooldown: 2,
    basePower: 0, accuracyBase: 88, formula: 'genjutsu', pose: 'ninjutsu', rank: 'D',
    tags: ['Genjutsu', 'Visual', 'Disruption'],
    debuff: { label: 'Off-Balance', baseChance: 45 },
    description: 'Show one seeing enemy a false opening. No damage; after delivery, a separate Resolve/Perception contest can cause Off-Balance. The next landed damaging physical hit exploits it; utility throws leave it intact. May interrupt a forming jutsu through a separate contest. Expires after one target turn. Repeat exposure adds up to 30 points of resistance. Release removes it; medical cures cannot undo it or a completed interruption.'
  }),
  'Minor Veil': action({
    id: 'minor-veil', label: 'Minor Veil', category: 'Genjutsu', cost: 6, cooldown: 2,
    targetType: 'enemy', formula: 'genjutsu', basePower: 0, accuracyBase: 92, pose: 'ninjutsu', rank: 'D',
    debuff: {label:'Veiled Target',baseChance:55},
    tags: ['Genjutsu', 'Visual', 'Defensive'],
    description: 'Choose one seeing enemy observer. After delivery, a separate Resolve/Perception contest can make their next direct attack against you lose 20 accuracy points. The illusion then ends even on a miss. Other targets and area attacks are unaffected. Expires after two observer turns; Genjutsu Release removes it. Repeat exposure adds up to 30 points of resistance. Aim penalties use the strongest applicable value, never their sum.'
  }),

  'Clone Technique': action({
    id: 'clone-technique', sourceId: 'NIN-002', label: 'Clone Technique', category: 'Special', cost: 5, cooldown: 2,
    targetType: 'self', formula: 'support', pose: 'ninjutsu', effect: 'clone', rank: 'E',
    tags: ['Academy', 'Ninjutsu', 'Deception'],
    description: 'Protect yourself or one conscious ally with a visual decoy. Spread places a weaker decoy on each of you. Control and Clone proficiency oppose the attacker’s Perception. Each decoy can divert one direct attack and expires at the protected ninja’s third upcoming turn. Area attacks bypass and disperse it.'
  }),
  'Transformation': action({
    id: 'transformation', sourceId: 'NIN-001', sourceName: 'Transformation Technique', label: 'Transformation', category: 'Special', cost: 4, cooldown: 2,
    targetType: 'self', formula: 'support', pose: 'ninjutsu', effect: 'transformation', rank: 'E',
    tags: ['Academy', 'Ninjutsu', 'Utility'],
    description: 'Choose a visible enemy or squadmate and one enemy observer. Enemy disguise can reduce their next attack accuracy against you; ally disguise can draw their next direct attack on that squadmate onto you. No copied powers. Recognition improves with repeated exposure. Ends next own turn, on damage or when acting.'
  }),
  'Substitution': action({
    id: 'substitution', sourceId: 'NIN-003', sourceName: 'Substitution Technique', label: 'Substitution', category: 'Special', cost: 8, cooldown: 2,
    targetType: 'self', formula: 'support', pose: 'ninjutsu', effect: 'substitution', rank: 'E',
    tags: ['Academy', 'Defensive', 'Ninjutsu'],
    description: 'Prepare one escape until your next turn. Choose next damaging hit, fatal hit, a damage threshold, or a critical or Heavy hit. Cancel the qualifying hit and its on-hit effects. Existing conditions and damage over time continue.'
  }),

  'Kunai Throw': action({
    id: 'kunai-throw', sourceId: 'BUK-001', label: 'Kunai Throw', category: 'Weapon Arts', type: 'Bukijutsu', cost: 0,
    basePower: 8, accuracyBase: 92, formula: 'weapon', pose: 'ranged', rank: 'E', weaponSkill: 'Kunai',
    tags: ['Bukijutsu', 'Kunai', 'Ranged'], requiredEquipment: ['Kunai'],
    description: 'A basic ranged kunai attack. Requires an equipped kunai pouch or compatible field kit. A Genin with Kunai familiarity 55 gains 25 learning toward Kunai Fan every four recorded uses.'
  }),
  'Shuriken Toss': action({
    id: 'shuriken-toss', label: 'Shuriken Toss', category: 'Weapon Arts', type: 'Bukijutsu', cost: 0,
    basePower: 7, accuracyBase: 94, formula: 'weapon', pose: 'ranged', rank: 'E', weaponSkill: 'Shuriken',
    tags: ['Bukijutsu', 'Shuriken', 'Ranged'], requiredEquipment: ['Shuriken'],
    description: 'A basic shuriken attack enabled by an equipped shuriken pouch.'
  }),
  'Senbon Throw': action({
    id: 'senbon-throw', label: 'Senbon Throw', category: 'Weapon Arts', type: 'Bukijutsu', cost: 0,
    basePower: 6, accuracyBase: 96, formula: 'weapon', pose: 'ranged', rank: 'E', weaponSkill: 'Senbon',
    tags: ['Bukijutsu', 'Senbon', 'Ranged', 'Precision'], requiredEquipment: ['Senbon'],
    description: 'A precise basic senbon attack enabled by an equipped senbon kit.'
  }),
  'Basic Slash': action({
    id: 'basic-slash', label: 'Basic Slash', category: 'Weapon Arts', type: 'Kenjutsu', cost: 0,
    basePower: 10, accuracyBase: 93, formula: 'weapon', pose: 'taijutsu', rank: 'E', weaponSkill: 'Blade',
    tags: ['Kenjutsu', 'Sword', 'Melee'], requiredEquipment: ['Sword'],
    description: 'A straightforward sword cut. Knowing swordplay is not enough—the ninja must have a compatible sword equipped.'
  }),
  'Staff Strike': action({
    id: 'staff-strike', label: 'Staff Strike', category: 'Weapon Arts', type: 'Bukijutsu', cost: 0,
    basePower: 9, accuracyBase: 93, formula: 'weapon', pose: 'taijutsu', rank: 'E', weaponSkill: 'Staff',
    tags: ['Bukijutsu', 'Staff', 'Melee'], requiredEquipment: ['Staff'],
    description: 'A basic staff strike enabled by an equipped combat staff.'
  }),
  'Kunai Feint': action({
    id: 'kunai-feint', label: 'Kunai Feint', category: 'Weapon Arts', type: 'Bukijutsu', cost: 0, cooldown: 2, damageScale: .5,
    basePower: 9, accuracyBase: 94, formula: 'weapon', pose: 'ranged', rank: 'D', weaponSkill: 'Kunai',
    tags: ['Bukijutsu', 'Kunai', 'Ranged', 'Feint', 'Control'], requiredEquipment: ['Kunai'],
    debuff: { label: 'Defense Down', baseChance: 35, options: {turns:1} },
    description: 'Spend one kunai, including on a miss, for a half-strength throwing attack including stat scaling. A 35% base chance lowers Defense by 15% for one target turn. No Off-Balance or extra opening bonus. Guard Recovery cures the physical penalty.'
  }),
  'Shuriken Fan': action({
    id: 'shuriken-fan', label: 'Shuriken Fan', area: true, maxTargets: 2, category: 'Weapon Arts', type: 'Bukijutsu', cost: 0, cooldown: 2,
    basePower: 11, accuracyBase: 90, formula: 'weapon', pose: 'ranged', rank: 'D', weaponSkill: 'Shuriken',
    tags: ['Bukijutsu', 'Shuriken', 'Ranged', 'Spread'], requiredEquipment: ['Shuriken'],
    description: 'Spend three shuriken once on a controlled spread against one or two chosen enemies. Each takes a separate hit check at 60% of the former focused damage, including weapon scaling. Allies are outside the selected spread. Area coverage bypasses clones and disguises; each target may Guard or Substitute. One target does not concentrate the unused damage.'
  }),
  'Senbon Pin': action({
    id: 'senbon-pin', label: 'Senbon Pin', category: 'Weapon Arts', type: 'Bukijutsu', cost: 0,
    basePower: 7, accuracyBase: 96, formula: 'weapon', pose: 'ranged', rank: 'D', weaponSkill: 'Senbon',
    tags: ['Bukijutsu', 'Senbon', 'Ranged', 'Precision', 'Control'], requiredEquipment: ['Senbon'],
    debuff: { label: 'Slow', baseChance: 48 },
    description: 'Target a movement line or pressure point with precise senbon placement, with a chance to reduce turn-meter speed by 20% for two target turns.'
  }),
  Crosscut: action({
    id: 'crosscut', label: 'Crosscut', category: 'Weapon Arts', type: 'Kenjutsu', cost: 0, cooldown: 2,
    basePower: 15, accuracyBase: 90, formula: 'weapon', pose: 'taijutsu', rank: 'D', weaponSkill: 'Blade',
    tags: ['Kenjutsu', 'Sword', 'Melee', 'Power'], requiredEquipment: ['Sword'],
    description: 'A practiced two-line sword combination that commits to a stronger finishing cut. Requires both learned Kenjutsu and an equipped sword.'
  }),
  'Staff Sweep': action({
    id: 'staff-sweep', label: 'Staff Sweep', category: 'Weapon Arts', type: 'Bukijutsu', cost: 0, cooldown: 2,
    basePower: 10, accuracyBase: 92, formula: 'weapon', pose: 'taijutsu', rank: 'D', weaponSkill: 'Staff',
    tags: ['Bukijutsu', 'Staff', 'Melee', 'Control'], requiredEquipment: ['Staff'],
    debuff: { label: 'Off-Balance', baseChance: 58 },
    description: 'Use the staff’s reach to attack footing and posture, dealing moderate damage with a strong chance to unbalance the target.'
  }),

  Guard: action({
    id: 'guard', label: 'Guard', category: 'Tactics', type: 'Tactics', cost: 0,
    targetType: 'self', formula: 'support', pose: 'idle', effect: 'guard',
    tags: ['Tactics', 'Defense'],
    description: 'Brace for the next attack, reducing incoming damage and recovering a little chakra.'
  }),
  Wait: action({
    id: 'wait', label: 'Wait', category: 'Tactics', type: 'Tactics', cost: 0,
    targetType: 'self', formula: 'support', pose: 'idle', effect: 'wait',
    tags: ['Tactics', 'Recovery'],
    description: 'Hold position, watch the field, and recover a small amount of chakra.'
  })
};

for(const [label,id,skill] of [['Chain & Sickle','chain-sickle','Chain & Sickle'],['War Fan','war-fan','War Fan'],['Chakra Blades','chakra-blades','Chakra Blades']]) {
 TECHNIQUE_LIBRARY[label+' Strike']=action({id:id+'-strike',label:label+' Strike',category:'Weapon Arts',rank:'E',basePower:9,formula:'weapon',weaponSkill:skill,requiredEquipment:[skill],description:'A basic physical weapon attack. No automatic elemental effect, binding, or chakra enhancement.',tags:['Bukijutsu','Melee']});
}

const PRIMARY_PACKAGES = {
  Ninjutsu: ['Chakra Focus', 'Projected Strike', 'Chakra Burst'],
  Taijutsu: ['Sweeping Kick', 'Driving Strike', 'Guard Break'],
  Genjutsu: ['False Sound', 'Distracting Image', 'Minor Veil']
};

function uniqueActions(actions) {
  const seen = new Set();
  return actions.filter(item => {
    if (!item || seen.has(item.id)) return false;
    seen.add(item.id);
    return true;
  });
}

function maxGeneratedToolFamiliarity(student) {
  return Math.max(35, ...Object.values(student?.hidden?.toolFamiliarity || {}));
}

function joninWeaponFamiliarities(jonin) {
  const toolSpecialist = jonin?.specialty === 'Ninja Tools';
  const taijutsuWeight = jonin?.primary === 'Taijutsu' ? 1 : jonin?.secondary === 'Taijutsu' ? 0.5 : 0;
  const values = {
    Kunai: toolSpecialist ? 94 : 78,
    Shuriken: toolSpecialist ? 92 : 75,
    Senbon: toolSpecialist ? 86 : 66,
    Blade: Math.min(94, 70 + Math.round(taijutsuWeight * 14) + (toolSpecialist ? 4 : 0)),
    Staff: Math.min(92, 68 + Math.round(taijutsuWeight * 12) + (toolSpecialist ? 4 : 0))
  };
  if (jonin?.creationVersion === 1) {
    for (const k of ['Kunai','Shuriken','Senbon','Blade','Staff','Chain & Sickle','War Fan','Chakra Blades']) values[k] = toolSpecialist ? 82 : 70;
    for (const w of jonin.priorityWeapons || []) values[w === 'Sword' ? 'Blade' : w] = 92;
  }
  return values;
}

function applyWeaponFamiliarity(actions, familiarities, legacyToolScore) {
  return actions.map(item => {
    if (!item || item.formula !== 'weapon' || !item.weaponSkill) return item;
    const familiarity = familiarities?.[item.weaponSkill] ?? legacyToolScore ?? 50;
    const legacy = legacyToolScore ?? 50;
    const delta = familiarity - legacy;
    if(item.canonicalProjectile||item.chakraBlade)return {...item,weaponFamiliarity:familiarity};

    // M3 combat still carries one legacy generic tool score. Offset the action-specific
    // base values so the existing formula resolves exactly as if it had used this weapon's
    // own familiarity. Once combat persistence is refactored, the raw familiarity can be
    // consumed directly instead of through this compatibility adjustment.
    return {
      ...item,
      basePower: item.basePower + delta * 0.16,
      accuracyBase: item.accuracyBase + delta * 0.06,
      weaponFamiliarity: familiarity
    };
  });
}

const LEGACY_SHURIKEN_FAN=TECHNIQUE_LIBRARY['Shuriken Fan'];
Object.assign(TECHNIQUE_LIBRARY, Object.fromEntries(Object.entries(TOOL_ACTIONS).filter(([label])=>label!=='Shuriken Fan')), TERRAIN_ACTIONS, SEALING_ACTIONS, SENSORY_ACTIONS, PUPPET_ACTIONS, FIRE_ACTIONS, WIND_ACTIONS, GENJUTSU_PREREQUISITE_ACTIONS, WALL_ACTIONS, MEDICAL_ACTIONS, LIGHTNING_PREREQUISITE_ACTIONS, {'Chakra Thread':CHAKRA_THREAD,'Chakra Guard':CHAKRA_GUARD,'Deflection Current':DEFLECTION_CURRENT});
Object.assign(TECHNIQUE_LIBRARY, DISCIPLINE_ACTIONS, BODY_FLICKER_ACTIONS);
for (const technique of [BURST_STEP, ...CANONICAL_TAIJUTSU_DEFENSE, ...CANONICAL_TAIJUTSU, ...CANONICAL_WEAPON_ARTS]) {
  TECHNIQUE_LIBRARY[technique.label] = technique;
}
for (const technique of [...CANONICAL_GENJUTSU,...CANONICAL_MEDICAL_SUPPORT,...CANONICAL_MEDICAL_PRECISION]) {
  TECHNIQUE_LIBRARY[technique.label] = technique;
}

const FOUNDATION_SOURCE_ALIASES = new Map(['Straight Punch', 'Transformation', 'Substitution'].map(label => {
  const definition = TECHNIQUE_LIBRARY[label];
  return [definition.sourceName, definition];
}));
FOUNDATION_SOURCE_ALIASES.set(LOW_SWEEP.sourceName, LOW_SWEEP);

export function techniqueByLabel(label) {
  return TECHNIQUE_LIBRARY[label] || FOUNDATION_SOURCE_ALIASES.get(label) || null;
}

export function techniqueById(id) {
  return Object.values(TECHNIQUE_LIBRARY).find(item => item.id === id) || null;
}

export function equipmentHas(actor, requirement) {
  return (actor?.equipment || []).some(item => item === requirement);
}

export function missingEquipment(actor, actionDef) {
  return (actionDef?.requiredEquipment || []).filter(item => !equipmentHas(actor, item));
}

function equipmentProfile(loadout) {
  const equipment = equipmentCapabilities(loadout);
  const equipmentLabels = loadoutEquipmentLabels(loadout);
  const basicActions = basicEquipmentTechniqueLabels(loadout).map(techniqueByLabel).filter(Boolean);
  return { equipment, equipmentLabels, basicActions };
}

export function buildGeninCombatProfile(student) {
  const gear = equipmentProfile(student?.equipmentLoadout);
  const learned = (student?.visible?.techniques || [])
    .map(label=>label==='Shuriken Fan'?LEGACY_SHURIKEN_FAN:techniqueByLabel(label))
    .filter(item => item?.combatUsable !== false);

  const actions = uniqueActions([
    TECHNIQUE_LIBRARY['Straight Punch'],
    ...learned,
    ...gear.basicActions,
    TECHNIQUE_LIBRARY.Guard,
    TECHNIQUE_LIBRARY.Wait
  ]);
  const legacyToolScore = maxGeneratedToolFamiliarity(student);
  const specializedActions = applyWeaponFamiliarity(actions, student?.hidden?.toolFamiliarity || {}, legacyToolScore);

  return { equipment: gear.equipment, equipmentLabels: gear.equipmentLabels, actions: specializedActions };
}

export function buildJoninCombatProfile(jonin) {
  const gear = equipmentProfile(jonin?.equipmentLoadout);
  const primary = PRIMARY_PACKAGES[jonin?.primary] || [];
  const secondary = (PRIMARY_PACKAGES[jonin?.secondary] || []).slice(0, 2);
  const nature = NATURE_PACKAGES[jonin?.affinity] || [];
  const known = jonin?.knownTechniques?.length
    ? jonin.knownTechniques
    : ['Straight Punch', ...primary, ...secondary, ...nature,...(['Medical','Medical Arts'].includes(jonin?.specialty)?['Healing Palm']:[]), 'Substitution'];
  const learned = [
    ...known,
    ...(known.includes('Puppet Deployment')?['Recall Puppet']:[]),
    ...(known.includes('Sword Quickdraw')?['Ready Sword']:[]),
    ...gear.basicActions.map(item => item.label),
    'Guard',
    'Wait'
  ].map(label=>label==='Shuriken Fan'?(jonin?.purchasedTechniqueIds?.includes('shuriken-fan')?TOOL_ACTIONS['Shuriken Fan']:LEGACY_SHURIKEN_FAN):techniqueByLabel(label)).filter(item=>item&&item.combatUsable!==false);
  const legacyToolScore = jonin?.specialty === 'Ninja Tools' ? 92 : 72;
  const specializedActions = applyWeaponFamiliarity(uniqueActions(learned), joninWeaponFamiliarities(jonin), legacyToolScore);

  return { equipment: gear.equipment, equipmentLabels: gear.equipmentLabels, actions: specializedActions };
}

export function buildEnemyCombatProfile(role, affinity = null) {
  const equipment = role === 'Scout' ? ['Kunai'] : [];
  const actions = [TECHNIQUE_LIBRARY['Straight Punch'], TECHNIQUE_LIBRARY.Guard];
  if (role === 'Scout') actions.push(TECHNIQUE_LIBRARY['Kunai Throw']);
  if (role === 'Trickster') actions.push(TECHNIQUE_LIBRARY['False Sound'], TECHNIQUE_LIBRARY['Projected Strike']);
  if (role === 'Bruiser') actions.push(TECHNIQUE_LIBRARY['Driving Strike']);
  const natureStarter = NATURE_STARTER_TECHNIQUES[affinity];
  if (natureStarter) actions.push(TECHNIQUE_LIBRARY[natureStarter]);
  return { equipment, equipmentLabels: role === 'Scout' ? ['Kunai Pouch'] : [], actions: uniqueActions(actions) };
}

for(const [source,lessons] of Object.entries(STARTER_STUDIES)){if(TECHNIQUE_LIBRARY[source])TECHNIQUE_LIBRARY[source].description+=` Beginner study: every four recorded uses gives 25 learning toward the first eligible unlearned lesson, in order: ${lessons.join(", ")}. 100 learning unlocks use, not mastery.`;}
