# D-rank combat revision: decisions and expanded starter pool

Status: design specification, 2026-09-22. User directions below are accepted requirements; all newly supplied values, candidate names and detailed implementation choices are WORKING proposals. This document does not claim these mechanics or new moves are already implemented. Keep PR #38 draft and unmerged. Preserve inventory, learning, character history and existing known techniques.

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

## 2. Status vocabulary and timing

Currently Off-Balance and Disrupted are identical weakening labels. Retire the vague player-facing Disrupted label. Use an explicit effect name instead of maintaining synonyms for the same mechanic.

| Status | Working mechanical definition | Duration / counters |
| --- | --- | --- |
| Off-Balance | Opening: next landed direct physical/weapon attack receives +15% damage; specialized follow-ups use their stated bonus instead, never stack both. | Consumed by that attack or expires after target's next action. No automatic paralysis, damage debuff or turn loss. |
| Weakened | -15% outgoing direct attack damage. Intimidated is flavor/source text, not another stacking status. | One completed damaging action, or two own action opportunities. Does not reduce fixed healing or consumable effects. |
| Slow | +15% action recovery time after target's next action. | One action; no removal of earned turn-gauge progress or perpetual rescheduling. |
| Accuracy Down | -15 percentage points to the next offensive hit check. | One offensive action, maximum two own turns. A group version is weaker. |
| Shaken | +15 percentage points execution-failure chance for the next cast; total extra failure from this status capped at 15. | One cast, maximum two own turns. Does not affect basic punches/throws. |
| Burn | At end of each of next two target turns, damage = min(6, max(1, ceil(2% target max HP))). | No intensity stacking; reapplication refreshes only. Appropriate water treatment or Wound Closure removes it. Ordinary Burn damages HP, not permanent injury directly. |
| Paralysis | On next own action opportunity, 25% chance of losing that action; otherwise act normally. Consume the status after this single check. | Electrical/nerve counterplay, cure and resistance; after a paralysis check, immune to reapplication until completing one normal action. No chain-lock. |
| Confused | On the next basic offensive action, 25% chance to redirect a basic strike to a valid ally of the attacker; otherwise act as ordered. | One check; expires after next action even if that action is not eligible. No forced expensive/AoE/medical/summon cast. If no valid ally exists, no redirection. Preview possible friendly-fire risk. |

For this beginner pass, do not add a separate Stun status synonymous with Paralysis. Reserve guaranteed action loss for later authored, higher-cost techniques with resistance/recovery rules. Distinguish ordinary cast interruption caused by taking a hit from Shaken's failure chance and Paralysis's action check. No percentage is guaranteed merely because a hit landed: attacks with secondary effects roll application, then the status follows the definition above.

Use explicit apply/expiry events stored in the save. A newly applied end-turn status does not tick immediately during its application action. Duplicate same-status applications do not multiply strength or stack durations without limit. Bosses show specific resistance or immunity, not hidden exemptions; e.g. anatomical moves fail against unsupported anatomy. D-rank control should create openings rather than remove multiple turns.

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
| Lightning | Static Touch: low contact damage, 35% Paralysis application. Spark Needle: low ranged damage, 20% Paralysis application. Flash Step: brief movement/evasion, no armor or teleportation. | Static Field: cost 8/CD 3, two-target tiny damage, 15% Paralysis application each; preview affected area and any ally exposure. Conductive Tap: cost 5/CD 2, low contact damage, 35% Shaken application; affects casting reliability, not permanent nerve injury. |

Application chance is separate from Paralysis's subsequent 25% skip check: e.g. 35% application gives only an 8.75% base combined skip probability before resistance and attack accuracy. Show both stages clearly, or use qualitative language with detailed tooltips. Do not label 35% application as 35% guaranteed action loss.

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
| Broken Sequence (new working candidate) | 6 / 2 | 45% Shaken application. No damage; unreliable jutsu execution rather than physical paralysis. |
| Ally Release (GEN-017) | 5 / 1 | Contest to remove one identified Genjutsu from a conscious ally. A qualified user's self-release is an alternate target mode, not a separate learned move. Does not cure Burn or physical paralysis. |

Resistance uses target Resolve/Perception versus caster Control/Genjutsu proficiency. Repeat exposure increases resistance for that illusion during the encounter. Different accuracy penalties use strongest only. Illusions should not produce invisible permanent penalties. Release, taking appropriate disruptive damage where specified, and limited expiry provide counterplay. Enemy AI obeys the same applicable targeting, resistance, duration and resource rules.

## 8. Medical D-rank expansion

Keep Healing Palm at 10 chakra, up to 20 HP, conscious ally, no revival or permanent injury cure. Add/support existing planning entries first.

| Move | Source | Chakra / CD | Working effect |
| --- | --- | --- | --- |
| Chakra Diagnostic | MED-010 | 3 / 1 | Identify one ally's current treatable status and improve the next medical treatment's status-removal reliability; no HP recovery and no hidden full-stat reveal. |
| Wound Closure | MED-011 | 5 / 2 | Restore up to 8 HP and remove one minor Bleeding or Burn status. Does not heal severe trauma. Bleeding must have its own implemented definition before being offered as a target condition. |
| Field Stabilization | MED-001 | 5 / 2 | Pause worsening of an existing unstable injury under the injury resolver. Does not restore consciousness, grant a turn, reverse confirmed death or pretend 0 HP always means death. Gate until an actual unstable state exists. |
| Numbing Touch | New working candidate | 6 / 2 | Precise contact; very low damage, 35% Slow application on a supported humanoid target. Temporary impairment, not permanent ankle nerve destruction. Requires anatomy study plus medical foundations. |

One offensive D-rank medical candidate is sufficient initially; Nao's more advanced palm can be the next branch. Do not hand recent graduates advanced Chakra Scalpel or guaranteed limb paralysis. Ordinary first-aid kits remain useful: jutsu costs actions/chakra, medical access is qualified, and neither path automatically cures lasting injuries.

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

Nao C-rank escalation: use a recognizable technique she actually demonstrates. Proposed reward: Disrupting Palm, C-rank hybrid contact/control technique, low direct damage and a meaningful Shaken or Slow mode chosen when learning; do not use the old generic Disrupted label. Working cost 9, CD 2. Requires Control 50, medical/anatomy foundations or a clearly authored equivalent control curriculum, and an actual instruction/research route. Numbing Touch can serve as a prerequisite opportunity, not mandatory ancestry.

Peaceful path: helping Nao's family or resolving the shortage can earn a qualified later lesson, if she agrees and is available. Combat path: surviving and observing her palm creates an opportunity or small learning contribution after filing a report, not automatic theft of her full technique or guaranteed reward for fighting. Never make attacking her the only route to the useful reward. Preserve existing family, recruitment, retirement and settled-conflict state; a resolved Nao story does not respawn to farm lessons. One reward/opportunity ID per authored event. No boss drop chance is finalized here.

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
