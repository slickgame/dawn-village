# D-rank combat revision: decisions and expanded starter pool

Status: design specification, 2026-09-22, revised status/medicine decisions. User directions below are accepted requirements; all newly supplied values, candidate names and detailed implementation choices are WORKING proposals. This document does not claim these mechanics or new moves are already implemented. Keep PR #38 draft and unmerged. Preserve inventory, learning, character history and existing known techniques.

Implementation checkpoint: the first cooldown/status/medical foundation is now in [version 47 implementation review](combat-conditions-review.md). That review is authoritative for what is actually playable; the remaining candidates and more advanced behavior below are still proposals.

## Sources and precedence

- Current user direction: ordinary Taijutsu costs no chakra and uses cooldowns; broaden D-rank disciplines; preserve generic beginner Ninjutsu; implement Fire burn; differentiate contact/ranged, elemental defenses and Genjutsu; Clone uses 50/50 real/decoy targeting; Substitution has selectable damage-negation triggers; expand medical support and limited offensive medicine; weapons outperform basic unarmed strikes; rebalance recovery tactics; replace instant escalation technique rewards with learning; add an authored Nao reward.
- [02 - Jutsu & Moves Database](https://docs.google.com/spreadsheets/d/1GGhfbDhGUc7GDM_yEaE5FJYZsGfOtkZhPOpxJilsWe0/edit): NIN-001/002/003 specify disguise, nonphysical decoys and armed Substitution. Existing D-rank candidates include Body Flicker, Chakra Pulse/Thread, Hook Strike, Rising Knee, Shoulder Throw, Burst Step, False Footing, Phantom Double, Distant Voice, Ally Release, Field Stabilization, Chakra Diagnostic and Wound Closure.
- [16 - Training, Jutsu Learning & Technique Evolution](https://docs.google.com/document/d/1X1cRn_ygkonCeKPcFwib7XUt8uD0pnNgdh-aahx_2as/edit): learning progresses through discovery, eligibility, training and initial proficiency; no automatic mastery or giant skill tree.
- [Mission-node decisions](https://drive.google.com/file/d/1lHsQ8Td8vk3H_e7hSN8sxMMtHEFkn-bz/view): preserve actual participants, authored Nao history/retirement, noncombat choices and once-only persistent rewards.
- [Current implemented move audit](https://github.com/slickgame/dawn-village/blob/feature/mission-routes-v33/docs/current-techniques-review.md).

The new 50/50 Clone instruction overrides the earlier unspecified Perception-based decoy-selection curve. Do not quietly replace it with an easier enemy detection roll. The database's many future C/B/A/S moves remain future content; none become implemented simply by appearing in this revision.

## 1. Cooldowns, ordinary Taijutsu and physical power

Cooldown is measured in the user's OWN subsequent action opportunities, not global turns, seconds or animation time. CD 1 means: use on action 1, unavailable on action 2, ready on action 3. CD 2 means unavailable on actions 2 and 3, ready on action 4. A missed committed attack starts cooldown; cancelled targeting does not. Save cooldown state through reload and combat checkpoints. No reduction from opening menus or extra opponent turns. A lost action still advances the affected actor's cooldown once. Reset between separate encounters, not by re-entering an active battle.

| Existing move | Chakra | Working CD | Revised role |
| --- | ---: | ---: | --- |
| Straight Punch | 0 | 0 | Dependable baseline physical attack. |
| Sweeping Kick | 0 | 2 | Light damage; 45% base Off-Balance chance on a landed hit. Grounded, balance-dependent targets only. |
| Driving Strike | 0 | 1 | Moderate committed hit; +20% damage when the target is Off-Balance, consuming that opening. |
| Guard Break | 0 | 2 | Low damage; on a landed hit remove ordinary Guard before resolving damage. Does not erase Substitution, decoys or substantial elemental barriers. |

All three requested chakra removals are mandatory. Special future chakra-enhanced Taijutsu may still cost chakra when that enhancement is explicit. No new stamina meter is needed for this pass.

Expand ordinary D-rank Taijutsu with existing planning candidates:

| Candidate | Source | Chakra / CD | Working effect and limitation |
| --- | --- | --- | --- |
| Hook Strike | TAI-010 | 0 / 1 | Moderate close attack, +10 percentage points hit chance against an Off-Balance opponent; no second status. |
| Rising Knee | TAI-011 | 0 / 2 | Short-reach follow-up; modest power, +25% against Off-Balance, consumes the opening. Alternative to Driving Strike, not guaranteed superior. |
| Shoulder Throw | TAI-013 | 0 / 3 | Low damage and 40% chance of Slow. Strong size/Strength resistance; cannot throw the giant cat as if human-sized. |
| Burst Step | TAI-018 | 0 / 2 | Physical evasive footwork: +10 percentage points evasion against one next direct attack, expires at next own turn. Does not grant an extra attack. |

Do not add Low Sweep or Leg Reap as duplicate player buttons yet: compare their planned footing roles with Sweeping Kick first. Nao can retain her enemy action name Low Sweep.

Weapons should beat plain punches/kicks in direct injury potential, with ammunition, equipment, recovery and utility as tradeoffs. Target roughly 15-35% more expected damage for a basic weapon strike than Straight Punch on comparable competent users, before situational advantages. This is a calibration target, not a universal law that a novice sword user outdamages a Taijutsu specialist. Refit the existing large flat weapon bonuses rather than stacking another buff. Measure hit chance, damage, action recovery and ammunition together. Advanced unarmed techniques can remain competitive through skill and conditional effects.

Ordinary Shuriken Fan, Crosscut and Staff Sweep should also use 0 chakra unless their description explicitly includes chakra enhancement. Working CDs: Fan 2, Crosscut 2, Staff Sweep 2. Fan spends three shuriken; Crosscut can use two contacts with one shared total power budget and one opening bonus, not double full damage. Staff Sweep gains Off-Balance utility. Keep basic weapon attacks available at CD 0; consider CD 1 for Kunai Feint and Senbon Pin.

## 2. Revised status vocabulary and timing

Updated by user direction: Off-Balance can interrupt casting; Shaken is removed and replaced with Defense Down; Slow reduces turn-meter speed; Weakened is renamed Damage Output Decrease; Burn and Paralysis last FOUR target turns. These changes supersede the previous two-turn Burn, one-check Paralysis and recovery-only Slow proposals.

| Status | Revised definition | Working tuning / expiry |
| --- | --- | --- |
| Off-Balance | Physical opening and a chance to interrupt a jutsu CURRENTLY being cast when the status is applied. Does not add failure chance to a future cast. | Next physical follow-up +15% damage, consumed or expires after next target turn; 40% interrupt contest after successful application to a casting target, modified by cast stability. Only one interruption resolution, never double-roll the generic damage-interrupt system as well. |
| Defense Down | Increases incoming direct attack damage, separately from a footing/casting interruption. | Working +15% incoming direct damage for two target turns. Does not remove Guard or affect fixed Burn ticks. Off-Balance and Defense Down use the stronger applicable vulnerability rather than multiplying together. |
| Slow | Reduces the speed at which the character's turn meter fills. | Working -20% fill speed for two target turns. Preserve already-earned meter progress; no extra recovery penalty. Recompute scheduled next turn using remaining distance, not the full meter. |
| Damage Output Decrease | Reduces outgoing direct attack damage. | Working -15% for two target turns; no effect on healing or fixed consumable/Burn damage. Intimidated may remain source flavor, not another stacking condition. |
| Accuracy Down | Reduces offensive hit chance. | Working -15 percentage points for two target turns; group applications may use -10. |
| Paralysis | Persists for FOUR target action opportunities; at each, chance to lose that action. | Working 25% skip check at each opportunity. No two consecutive forced skips: after a skipped turn, the next opportunity cannot be skipped by Paralysis. Duration still decreases on skipped/protected turns. Reapplication does not extend an active instance; after expiry/cure allow one normal action before another application. |
| Burn | Damage over FOUR target turns. | Working per tick min(6, max(1, ceil(2% target max HP))). Tick at target-turn end, including paralysis-lost turns. No intensity stacking; reapplication refreshes to four remaining turns, never adds durations. Water treatment or specific Burn cure removes it. |
| Confused | Chance of a basic offensive action selecting a valid ally of the attacker. | Keep prior limited one-check 25% redirection proposal; no forced expensive/AoE/healing cast. A separate Genjutsu effect, not Paralysis or Accuracy Down. |

A target turn means that character's own action opportunity, not a global round or another combatant's move. Application does not immediately consume a turn. Meter speed recovery after Slow expiry preserves progress. Burn and Paralysis counters persist through reload; animations and browsing never tick them. Slow may make a four-turn status last longer in timeline time, so do not also extend its turn count. Same-family buffs/debuffs do not stack strength indefinitely.

Curing Off-Balance removes a remaining opening but cannot undo an already interrupted cast. Curing Defense Down restores normal protection; it does not grant a new barrier. Paralysis recovery protection is a proposed anti-lock rule, not a reduction to the user's four-turn duration. Burn at these working values totals up to 8% max HP over four turns before the per-tick cap, not the previous two-turn total. No separate synonymous Stun status in the beginner pass.

## 3. Contact, ranged and area attacks

Current code mostly tags contact/range without enforcing distinct reach rules. Add action metadata and resolver differences without forcing a grid onto the Pokemon-like front/rear presentation.

- Contact: physical approach to one reachable target. May trigger a specifically armed counter or contact hazard on a landed contact. Barriers and Protect can block access. Does not need arbitrary self-damage on every melee use.
- Ranged: attack travels to a visible/reachable target; subject to projectile cover/deflection where relevant. Basic physical projectiles spend real ammo. Ranged does not automatically mean elemental, unblockable, or area damage.
- Movement actions change a small explicit access/evasion state; normal attacks return to the presentation's formation. No unseen distance bonuses.
- Area: resolve exactly the displayed target set. Pay chakra and cooldown once; separate hit, resistance, protection and status checks per actual target. A narrow D-rank attack normally affects at most two targets at reduced per-target output, not an entire team at single-target strength. Wider silhouettes do not imply AoE unless the definition says so.
- Visual clones do not shield the real character from an area that includes them. An ally caught in a genuinely indiscriminate area must be shown before confirmation. An enemy-only-targeted effect must explicitly be controlled and bounded; do not silently infer ally immunity for every explosion.
- Element matchups apply to interacting elemental techniques/barriers, not a target's innate nature. Keep affinity's learning and execution-efficiency benefits. A Water-affinity body is not automatically Water armor. Save and preview the actual defending barrier element, durability and duration.

## 4. Academy mechanics

### Clone Technique

One nonphysical combat decoy per caster in the initial implementation. When an opponent selects that caster with a normal direct single-target attack, choose real caster versus clone with a fixed 50/50 roll. Roll and save the choice once. A selected clone is eliminated and the real caster takes zero damage and receives no on-hit status from that attack. No clone damage, independent turn, copied inventory or experience farming. A real-target selection proceeds to the normal hit/defense resolution. AoE includes the real caster normally and clears the decoy if its area includes it. One attack sequence performs one diversion roll; a multi-hit attack does not reroll halfway onto the real character.

Working cost 5, CD 2, expiry at start of caster's third subsequent action opportunity or encounter end. Recast replaces rather than stacks decoys. Keep existing 4-chakra authored field uses and their saved outcomes. A future explicit reveal/dispel technique can remove a decoy before attacking; do not let a hidden Perception roll change the requested base 50/50 chance.

### Substitution

Preserve the earlier planning rule: arm on cast, pay chakra and begin cooldown immediately; expire at the START of caster's next turn. Working cost 8, CD 2. Compact choices:

1. Next hit.
2. Fatal hit: already-rolled incoming damage would reduce current HP to zero.
3. Heavy hit: damage is at least selected 20%, 30% or 50% of MAX HP. Show the chosen value in HP beside the percentage.

Compute incoming damage once, after applicable passive/Guard/barrier mitigation and before changing HP. Trigger only on a damaging hit; do not consume on a miss or a clone being hit. If triggered, cancel the entire qualifying attack's damage and hit-dependent effects against this character, then consume the armed response. For multi-hit attacks use the sequence total and negate that sequence for the protected character. Other targets of an AoE still resolve normally. No reroll at the trigger or after reload. Damage-over-time ticks do not trigger it; it is not a revival or cleansing of an existing status. No universal AoE exception that contradicts the user's cancellation rule; specifically inescapable attacks require a visible, authored tag and explanation.

Order: target/decoy selection -> hit check -> calculate defending mitigation and incoming damage -> Substitution trigger -> HP/on-hit effects -> consequences. Blocking a hit does not consume unrelated opponent buffs unless their rule says an attempt rather than a landed attack.

### Transformation

Reuse the existing Academy technique rather than add multiple learned moves. On cast choose a known visible reference and a purpose. Working cost 4, CD 2; ends at next own turn, on taking damage, or after an obvious offensive/signature action.

- Enemy appearance: briefly imitate a selected visible enemy. One observing enemy makes an identification contest; failed recognition causes hesitation/Accuracy Down on their next attack against the disguised caster. Does not steal enemy stats, moves, allegiance, credentials or bloodline.
- Ally appearance: imitate a consenting squadmate to draw attention. On one failed identification check, redirect a direct attack originally aimed at that model ally toward the disguised caster. This is a risky protective diversion, not guaranteed immunity. Show who may receive the hit.
- Civilian/object/known contact: contextual field deception only where authored. Preserve supply-courier infiltration and expand approved thief/courier event opportunities. No arbitrary combat invisibility through becoming a pebble.

Observers retain recognition per encounter; repeated same disguise against a fooled observer is less effective and cannot grant indefinite friendly-fire confusion. Use existing Perception versus Control/proficiency information; exact contest curve remains calibration. Do not implement enemy impersonation as guaranteed repeated high-damage ally attacks.

## 5. General beginner Ninjutsu

Keep Projected Strike and Chakra Burst as original beginner chakra attacks. Their generic nature is acceptable. Distinguish them through power, speed and cost, without pretending they are advanced canon techniques.

| Move | Chakra / CD | Working role |
| --- | --- | --- |
| Projected Strike (existing) | 7 / 0 | Modest precise single-target ranged damage; shorter recovery than Burst. |
| Chakra Burst (existing) | 10 / 1 | Stronger but less accurate single-target push; 25% Off-Balance chance; no forced extra turn loss. |
| Body Flicker (NIN-004) | 7 / 2 | Brief chakra-assisted evasion/access; stronger than physical Burst Step; no teleportation or extra attack. |
| Chakra Pulse (NIN-011) | 5 / 2 | Scan up to two foes for one visible concealment/decoy effect each; contest to reveal; no damage or omniscient full profile. Analyze still owns detailed enemy information. |
| Chakra Thread (NIN-018) | 4 / 2 | Tug one small loose tool or anchored thread into an enemy's path: 35% Off-Balance, no damage. Requires the relevant object/tool; cannot puppet living bodies. |
| Steady Flow (new working candidate) | 5 / 2 | Self preparation: reduce next cast's execution-failure chance by 10 percentage points; no raw stat growth, chakra creation or guaranteed success. |
| Scattered Pulse (new working candidate) | 8 / 2 | Very weak chakra pulses against two previewed enemies; each 20% chance of Accuracy Down at a weaker 10-point magnitude. Total direct output capped near one ordinary Projected Strike, divided between targets. |

A bounded group support/debuff option belongs in the pool; full enemy-party shutdown does not. General training access depends on actual foundations, not an exclusive Ninjutsu class.

## 6. Elemental D-rank revision and expansion

Existing moves retain identity and learned ownership. These are proposed per-move purposes; existing numerical power is recalibrated against the new effects. Names added below are candidates, not declarations of canon.

| Element | Existing moves revised | Two starter-pool additions |
| --- | --- | --- |
| Fire | Ember Shot: moderate damage, 25% Burn on hit. Cinder Veil: self concealment causing one attacker -15 hit chance, not a physical wall; no chakra refund. | Cinder Spray: cost 8/CD 2, two-target tiny damage, 15% Burn each. Warming Palm: cost 4/CD 2, ally cold-condition relief only when present; otherwise no cast, no healing or Burn cure. Utility alternative for cold missions. |
| Water | Jet: accurate low damage; Bullet: greater impact with 25% Off-Balance. Flowing Guard: one allied deflection against a projectile/fire hit, limited barrier strength; no chakra refund. | Dousing Splash: cost 4/CD 1, remove Burn from one ally without healing. Shallow Surge: cost 8/CD 2, tiny damage to two grounded targets, 20% Slow each; no effect on airborne targets. |
| Wind | Focused Gust: low damage plus Off-Balance; Cutter: cutting damage rather than copied footing status. Gale Step: one stronger evasive move, no teleportation. | Dust Gust: cost 6/CD 2, two-target Accuracy Down 10 points, 30% each; requires loose dust/debris. Guiding Breeze: cost 4/CD 2, one ally's next physical projectile gets +10 hit chance; no elemental conversion or damage doubling. |
| Earth | Stone Spear: grounded piercing damage. Brace: modest self barrier. Guard: stronger barrier usable on one ally; no chakra refund. | Stone Shot (NIN-310): cost 5/CD 0, low-power simple projectile; cheaper than Spear. Uneven Ground: cost 6/CD 2, no damage, 35% Slow against one grounded foe; deliberately weaker than planned C-rank Ground Snare. |
| Lightning | Static Touch: low contact damage, 35% Paralysis application. Spark Needle: low ranged damage, 20% Paralysis application. Flash Step: brief movement/evasion, no armor or teleportation. | Static Field: cost 8/CD 3, two-target tiny damage, 15% Paralysis application each; preview affected area and any ally exposure. Conductive Tap: cost 5/CD 2, low contact damage, 35% Off-Balance application with the shared current-cast interruption check; no permanent nerve injury. |

Application chance is separate from each of Paralysis's four subsequent action checks. For example, 35% application followed by a 25% first-turn skip check gives 8.75% base chance of losing that first turn before accuracy/resistance, but later turns still carry risk. Do not quote 8.75% as the total four-turn risk. Show remaining turns and anti-consecutive-skip protection clearly.

Rank reconciliation: the Drive database has some C-rank versions (including Flowing Guard) while the current game assigns D. This pass proposes deliberately limited D-rank behavior for current known moves; do not silently import advanced area/duration effects or relabel existing saves. Advanced variants need explicit later definitions and database reconciliation.

## 7. Genjutsu: separate effects, small pool and counterplay

Remove routine HP damage from simple sensory feints unless the technique explicitly causes a physical follow-up. Attack/defense penalties and false targets must state whose perception is affected.

| Move | Chakra / CD | Working effect |
| --- | --- | --- |
| False Sound (existing) | 5 / 1 | 55% application of Accuracy Down to one enemy. No damage. |
| Distracting Image (existing) | 6 / 2 | 45% Off-Balance opening for the next physical follow-up. No damage. Map planned False Opening/False Footing concepts here before adding duplicates. |
| Minor Veil (existing) | 6 / 2 | Contest one chosen observer; on failure their next direct attack against caster has -20 hit chance. Does not provide universal damage reduction. |
| Distant Voice (GEN-012) | 7 / 2 | Up to two observers; 30% Accuracy Down application each at 10-point magnitude. Distinct group variant of False Sound. |
| Phantom Double (GEN-011) | 6 / 2 | One failed-resistance observer may waste their next direct attack on a private false target. No clone visible to unaffected observers; no physical damage; expires after one observer action. |
| False Ally (new working candidate) | 8 / 3 | 40% Confused application to one enemy, then the status's one 25% redirect check. Basic attacks only. No guaranteed enemy friendly fire. |
| False Guard (new working candidate, replaces Broken Sequence) | 6 / 2 | 45% Defense Down application for two target turns. The illusion makes the opponent defend the wrong line; no direct damage or separate Shaken status. |
| Ally Release (GEN-017) | 5 / 1 | Contest to remove one identified Genjutsu from a conscious ally. A qualified user's self-release is an alternate target mode, not a separate learned move. Does not cure Burn or physical paralysis. |

Resistance uses target Resolve/Perception versus caster Control/Genjutsu proficiency. Repeat exposure increases resistance for that illusion during the encounter. Different accuracy penalties use strongest only. Illusions should not produce invisible permanent penalties. Release, taking appropriate disruptive damage where specified, and limited expiry provide counterplay. Enemy AI obeys the same applicable targeting, resistance, duration and resource rules.

## 8. Simplified medical D-rank cures and buffs

User prefers direct treatment over diagnostic/stabilization layers. Remove Chakra Diagnostic and Field Stabilization from this proposed starter pool; this does not delete underlying injury/rescue systems. Healing Palm remains up to 20 HP for 10 chakra on a conscious ally. Numbing Touch remains a low-damage contact move with a chance of Slow and anatomy prerequisites; no permanent nerve injury.

D-rank status treatment cures ONE named condition on ONE target. It does not grant percentage healing or cleanse every condition. Working names, costs 4-6 chakra and CD 1 remain provisional. Selection is disabled when its named status is absent; preview the actual effect. Not every recruit knows every cure.

| Proposed D-rank technique | Specific treatment |
| --- | --- |
| Steadying Touch | Remove Off-Balance; cannot restore an already interrupted cast. |
| Guard Recovery | Remove Defense Down; restore baseline defense, no new shield. |
| Mobility Recovery | Remove Slow; restore ordinary turn-meter fill speed without granting meter progress or an immediate action. |
| Strength Recovery | Remove Damage Output Decrease; no offensive boost beyond baseline. |
| Clear Sight | Remove physical Accuracy Down such as dust/herbal irritation. Illusion-caused accuracy loss requires Release. |
| Nerve Release | Remove Paralysis. No revival or permanent nerve repair. |
| Burn Treatment | Remove Burn; no HP restoration at D rank. Appropriate Water cleansing remains an alternative. |

Conditions store their source family (physical/chakra/illusion) without creating extra visible duplicate status names. Medical techniques handle treatable bodily/chakra conditions; Ally Release handles identified Genjutsu, including Confusion and illusion-origin accuracy/defense effects. Avoid pretending eye treatment removes a mental illusion. One cure per core medical status; one separate existing Genjutsu release route for illusions. Keep this distinction in simple eligibility text rather than another diagnosis menu.

Wound Closure becomes a later upgrade candidate, not a D-rank heal-and-multiple-status-cleanse exception. Suggested C-rank upgrade: one specific cure plus 10% target max HP recovery; e.g. Restorative Burn Treatment. Keep severe injury and death rules separate from combat HP/status cures.

Suggested C-rank Broad Treatment: remove ONE selected eligible bodily/chakra status from one conscious ally, higher chakra cost. It is universal in the range of medical statuses it can treat, not automatic removal of every ailment, Genjutsu, curse or permanent injury. An all-at-once medical cleanse belongs at B rank or higher if added. These rank/cost details are working proposals following the user's direction, not implemented techniques.

Add two straightforward D-rank medical buffs:
- Muscle Support: +10% physical/weapon damage for two recipient turns, no stacking; working 6 chakra/CD 2. It does not strengthen elemental jutsu, healing or permanent attributes.
- Circulation Support: +10% turn-meter fill speed for two recipient turns, no immediate meter jump, extra turn or stacking; working 6 chakra/CD 2. Opposing Slow takes precedence until cured, rather than making a buff a substitute for the specific cure.

The simple flow is select patient -> see the exact cure or buff -> confirm. No diagnosis prerequisite, stabilization minigame or added training menu. Pool size supplies specialist variety; starting loadouts remain small and learning prerequisites remain meaningful.

## 9. Recovery actions

Working values:

| Action | Chakra restored | Tradeoff |
| --- | ---: | --- |
| Guard | 3 | Defend against next direct hit; normal action. |
| Wait | 8 | Immediate modest recovery, no defensive benefit and no channel to interrupt. |
| Charge Chakra | 14 | Slower, exposed channel that can be interrupted; no defensive benefit. |
| Chakra Focus | 16 | Trained efficient recovery, CD 1, normal action; preserve a reason to learn it. |
| Protect | 0 | Give cover to someone else; relationship modifiers preserved. |

Restoration is bounded by missing chakra. No resource refund from damage barriers. Preview actual net changes. Measure recovery per action/timeline time and Healing Palm sustain, not just listed restoration. Wait remains a deliberate safer recovery option during pressure; Guard trades recovery for protection. Do not add another recovery currency or new menu.

## 10. Escalation learning rewards

Mutant cat: retain rare authored insight as a DISCOVERY or initial learning contribution, not both C-rank moves instantly. Require Transformation foundations and a research/instruction route. Choose Swipe or Intimidate as the initial focus; existing known techniques remain known after migration. No forced regression of old saves or duplicated claim rewards.

Nao C-rank escalation: prioritize a herb-based learning reward over the previously proposed Disrupting Palm reward. The actual enemy script already includes Herbal Irritant: she telegraphs a pouch, then applies a 20-point accuracy penalty unless the target Guards. It also contains Field Dressing, restoring 15% of her max HP once. These scripted actions were omitted from the earlier registry-only move count; they are existing encounter behaviors, not newly invented attacks. Current enemy irritant is not yet the unified timed Accuracy Down design.

Proposed learnable technique: Herbal Irritant, working C-rank Fieldcraft/Weapon Arts with medical preparation knowledge. Prepare and release a small pouch of irritating herbal powder at one target. Low or zero direct damage; applies Accuracy Down for two target turns on a successful exposure check. Guard or suitable face/air protection blocks it, preserving readable encounter counterplay. Working cost 0 chakra, CD 2, one prepared pouch consumed. It is not automatically Wind Release and is not restricted to Nao's affinity. Making or obtaining the pouch is an explicit item recipe/supply prerequisite to implement, never unlimited free powder or silently consuming the clinic's quest leaves.

Do not assume silverleaf's established medicinal use means raw silverleaf is poisonous. The technique uses a correctly prepared herbal blend; its exact ingredients are a working fiction/item definition. A future C-rank dispersal variant could reach two enemies for weaker accuracy suppression, but the initial single-target technique is sufficient.

Peaceful path: helping Nao's family or resolving the shortage can earn a later preparation lesson and technique-learning opportunity, if she agrees and is available. Combat path: surviving and observing her powder can reveal a research/instruction lead after reporting. Neither gives instant mastery or a duplicate pouch every time the report opens. Do not reward violence as the exclusive learning route. Preserve family, recruitment, retirement and settled-conflict states; resolved Nao content does not respawn for farming. Disrupting Palm remains her existing attack and a possible later curriculum branch, not this pass's primary encounter reward. No final boss-learning probability is assigned here.

## 11. Learning, UI and implementation acceptance

Expanded pool means more eligible possibilities across the campaign, not every fresh Genin knowing dozens of moves. Keep coherent starting repertoires and small per-character opportunity lists. Ordinary general arts are trainable through aptitude/foundations and knowledgeable instruction; specialties improve efficiency rather than creating arbitrary exclusive classes. Keep elemental prerequisites and medical/tool requirements. Common D-rank lessons continue +25 learning, reaching usable initial proficiency at 100, with mastery separate. Advanced/restricted rewards do not bypass prerequisites.

Reuse the existing Fight tabs, participant picker and compact per-technique settings. Display cooldown, target count, effect chance, duration, net chakra and any conditional trigger before confirming. Settings belong to Clone/Substitution/Transformation details; no bloated new training hub. On mobile, settings/results scroll and the confirmation button remains above the squad HUD. Preview the real game with original art after integration.

Implementation order and required evidence:
1. Shared statuses, owner-turn cooldowns, contact/ranged/AoE targeting and explicit elemental barriers. Verify expiry, no duplicate ticks, no chain paralysis, no affinity-body armor and equal rules for enemy/player.
2. Zero-chakra ordinary Taijutsu and weapon actions; new recovery values and actual weapon-versus-punch expected-damage comparisons.
3. Clone 50/50, armed Substitution and contextual Transformation. Test real/clone hit/miss, AoE, multi-hit, fatal/threshold triggers, damage-ordering, reload, invalid targets and break conditions.
4. Existing move effect conversion, then broaden each D-rank pool in small batches tied to real learning paths. Disabled or unimplemented medical/sensor states never appear as functioning options.
5. Save-safe escalation discovery and Nao lesson integration; test peaceful/combat routes, report deduplication, history and retired encounters.
6. Actual-game desktop/tablet/mobile comparison for every changed setting, target-selection and outcome flow. Keep PR draft and unmerged.

This specification records the full requested direction. Source-code integration, combat balance tests and new game captures remain implementation work; do not describe this planning update as shipped gameplay.
